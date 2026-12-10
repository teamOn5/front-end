import type { UserViewer } from "@/lib/user/userViewer";
import { myCouponService } from "@/service/coupon/my";

import type { CartCoupon, CartShop } from "./cartPort";

/**
 * 이 쇼핑몰에서 지금 주문에 쓸 수 있는 내 쿠폰
 * (GET /api/v1/coupons/me?status=ISSUED&shopId=&orderAmount=). 못 불러오면 쿠폰 없음.
 */
export async function usableShopCoupons(viewer: UserViewer, shop: CartShop): Promise<CartCoupon[]> {
  const orderAmount = shop.items
    .filter((item) => !item.soldOut)
    .reduce((sum, item) => sum + item.saleUnitPrice * item.quantity, 0);
  const response = await myCouponService().getMyCoupons(viewer, {
    status: "ISSUED",
    shopId: shop.shopId,
    orderAmount,
    page: 0,
    size: 100,
  });
  return (response.data?.content ?? [])
    .filter((coupon) => coupon.usable)
    .map((coupon) => ({
      userCouponId: coupon.userCouponId,
      name: coupon.couponName,
      discountAmount: coupon.expectedDiscountAmount ?? coupon.discountAmount ?? 0,
      minimumOrderAmount: coupon.minimumOrderAmount,
      discountRate: coupon.discountType === "PERCENT" ? coupon.discountRate : null,
      maxDiscountAmount: coupon.maxDiscountAmount,
    }));
}
