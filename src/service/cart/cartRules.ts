import type { Cart, CartCoupon, CartShop } from "./cartPort";

export type ShopTotals = {
  shopId: string;
  regularAmount: number;
  productAmount: number;
  couponDiscount: number;
  deliveryFee: number;
  total: number;
  selectedCount: number;
};

export type CartTotals = {
  shops: ShopTotals[];
  regularAmount: number;
  productAmount: number;
  couponDiscount: number;
  deliveryFee: number;
  total: number;
  selectedCount: number;
};

/** 화면에 보여 줄 예상 할인액. 실제 금액은 주문 때 서버가 다시 계산한다 */
function discountFor(coupon: CartCoupon, amount: number) {
  if (amount < (coupon.minimumOrderAmount ?? 0)) return 0;
  const value = coupon.discountRate
    ? Math.min(
        Math.floor((amount * coupon.discountRate) / 100),
        coupon.maxDiscountAmount ?? Number.POSITIVE_INFINITY
      )
    : coupon.discountAmount;
  return Math.min(value, amount);
}

/** 고른 상품만으로 쇼핑몰별·전체 금액을 낸다 (주문 화면에서도 같은 계산) */
export function shopTotals(shop: CartShop, selected: Set<string>): ShopTotals {
  const items = shop.items.filter((item) => selected.has(item.cartItemId) && !item.soldOut);
  const regularAmount = items.reduce((sum, item) => sum + item.regularUnitPrice * item.quantity, 0);
  const saleAmount = items.reduce((sum, item) => sum + item.saleUnitPrice * item.quantity, 0);
  const coupon = shop.coupons.find((item) => item.userCouponId === shop.appliedCouponId);
  const couponDiscount = items.length > 0 && coupon ? discountFor(coupon, saleAmount) : 0;
  const free =
    shop.deliveryFee === 0 ||
    (shop.freeDeliveryThreshold !== null && saleAmount >= shop.freeDeliveryThreshold);
  const deliveryFee = items.length === 0 || free ? 0 : shop.deliveryFee;
  return {
    shopId: shop.shopId,
    regularAmount,
    productAmount: saleAmount,
    couponDiscount,
    deliveryFee,
    total: saleAmount - couponDiscount + deliveryFee,
    selectedCount: items.length,
  };
}

export function cartTotals(cart: Cart, selected: Set<string>): CartTotals {
  const shops = cart.shops.map((shop) => shopTotals(shop, selected));
  const sum = (key: keyof Omit<ShopTotals, "shopId">) =>
    shops.reduce((total, shop) => total + shop[key], 0);
  return {
    shops,
    regularAmount: sum("regularAmount"),
    productAmount: sum("productAmount"),
    couponDiscount: sum("couponDiscount"),
    deliveryFee: sum("deliveryFee"),
    total: sum("total"),
    selectedCount: sum("selectedCount"),
  };
}
