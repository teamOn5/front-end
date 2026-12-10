import type { ShopViewer } from "@/lib/shop/shopViewer";
import type { ApiResponse } from "@/types/response/apiResponse";

/**
 * 스토어 쿠폰 (사용자 화면)
 * coupon-service ShopCouponController
 * - GET  /api/v1/coupons/shops/{shopId}               받을 수 있는 일반 쿠폰 + 내가 받았는지
 * - POST /api/v1/shop-coupons/{shopCouponId}/claims   쿠폰 받기 (한 장씩)
 * 게이트웨이가 두 경로 모두 로그인 토큰을 요구해서 비회원은 목록도 볼 수 없다.
 *
 * (프론트 먼저) 디자인에만 있는 값: tagLabel(위 작은 태그), sideNote(오른쪽 위 글씨),
 * footNote(아래 안내), subscriberOnly(구독자 전용)
 */
export type ShopCoupon = {
  shopCouponId: string;
  couponName: string;
  couponDescription: string | null;
  discountType: "FIXED" | "PERCENT";
  discountAmount: number | null;
  discountRate: number | null;
  maxDiscountAmount: number | null;
  minimumOrderAmount: number | null;
  endAt: string;
  soldOut: boolean;
  isClaimed: boolean;
  tagLabel: string;
  sideNote: string | null;
  footNote: string | null;
  subscriberOnly: boolean;
};

export interface ShopCouponPort {
  getCoupons(viewer: ShopViewer | null, shopUuid: string): Promise<ApiResponse<ShopCoupon[]>>;
  /** 받기. 새로 받은 쿠폰 id 목록을 돌려준다 */
  claim(
    viewer: ShopViewer,
    shopUuid: string,
    shopCouponIds: string[]
  ): Promise<ApiResponse<string[]>>;
}
