import type { UserViewer } from "@/lib/user/userViewer";
import type { PurchaseChannel } from "@/service/order/my/myOrderPort";
import type { ApiResponse } from "@/types/response/apiResponse";

export type CartSummary = {
  itemCount: number;
};

export type CartItem = {
  cartItemId: string;
  productId: string;
  optionCombinationId: string | null;
  productName: string;
  optionName: string;
  imageUrl: string | null;
  regularUnitPrice: number;
  saleUnitPrice: number;
  quantity: number;
  /** 배송: 내일 도착 보장 (무료배송) */
  deliveryLabel: string;
  soldOut: boolean;
  /** [단독] 표시 */
  exclusive: boolean;
  purchaseChannel: PurchaseChannel;
  contentId: string | null;
  contentTitle: string | null;
  /** #CART-ITEM-10492 / PROD-SN-8820 / OPT-SLV-01 (화면 표시용) */
  itemCode: string;
  productCode: string;
  optionCode: string;
};

export type CartCoupon = {
  userCouponId: string;
  name: string;
  discountAmount: number;
  /** 아래 세 값은 진짜 쿠폰에만 있다. 고른 상품 금액에 맞춰 할인액을 다시 계산한다 */
  minimumOrderAmount?: number | null;
  discountRate?: number | null;
  maxDiscountAmount?: number | null;
};

export type CartShop = {
  shopId: string;
  shopName: string;
  /** 공식 브랜드관 */
  badge: string | null;
  deliveryFee: number;
  /** 이 금액 이상이면 무료배송 (없으면 null) */
  freeDeliveryThreshold: number | null;
  coupons: CartCoupon[];
  appliedCouponId: string | null;
  /** 라이브 특전 사은품 */
  gift: string | null;
  items: CartItem[];
};

export type Cart = {
  cartId: string;
  shops: CartShop[];
};

/**
 * 장바구니 (product-service /api/v1/cart, cartApi). 가짜 구현은 cartMock.
 * 주문은 cartItemId 를 실어 order-service 로 보낸다.
 */
/** 장바구니에 담을 상품 한 줄 (서버 액션이 상품 상세를 다시 읽어 만든다. 브라우저 값은 믿지 않는다) */
export type AddCartItemInput = {
  shopId: string;
  shopName: string;
  productId: string;
  productCode: string;
  optionCombinationId: string;
  productName: string;
  optionName: string;
  imageUrl: string | null;
  regularUnitPrice: number;
  saleUnitPrice: number;
  quantity: number;
  /** 같은 상품·옵션을 다시 담을 때 합친 수량의 최대 (재고 · 1회 최대 구매 수) */
  maxQuantity: number;
  purchaseChannel: PurchaseChannel;
  /** 라이브 · 숏폼에서 담았으면 그 콘텐츠. 주문 API 가 LIVE · SHORTFORM 에는 반드시 요구한다 */
  contentId?: string | null;
  contentTitle?: string | null;
  /** true 면 같은 줄이 있어도 수량을 더하지 않고 이 수량으로 맞춘다 (바로 구매하기) */
  replaceQuantity?: boolean;
};

export type AddedCartItem = { cartItemId: string; itemCount: number };

export interface CartPort {
  getSummary(accountUuid: string): Promise<ApiResponse<CartSummary>>;
  getCart(viewer: UserViewer): Promise<ApiResponse<Cart>>;
  /** 담기. 같은 상품·옵션이 이미 있으면 수량을 더한다 */
  addItem(viewer: UserViewer, input: AddCartItemInput): Promise<ApiResponse<AddedCartItem>>;
  updateQuantity(
    viewer: UserViewer,
    cartItemId: string,
    quantity: number
  ): Promise<ApiResponse<null>>;
  removeItems(viewer: UserViewer, cartItemIds: string[]): Promise<ApiResponse<null>>;
  removeSoldOut(viewer: UserViewer): Promise<ApiResponse<null>>;
  applyCoupon(
    viewer: UserViewer,
    shopId: string,
    userCouponId: string | null
  ): Promise<ApiResponse<null>>;
}
