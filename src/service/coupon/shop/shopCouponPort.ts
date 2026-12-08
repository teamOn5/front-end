import type { ShopViewer } from "@/lib/shop/shopViewer";
import type { ApiResponse } from "@/types/response/apiResponse";

/**
 * 스토어 쿠폰 (사용자 화면)
 * coupon-service ShopCouponController
 * - GET /api/v1/coupons/shops/{shopId}  받을 수 있는 쿠폰 + 내가 받았는지 (헤더 X-User-Id, 비로그인은 생략)
 * (임시) 쿠폰 받기 API 는 아직 없다 → 받기는 가짜 저장소에만 기록한다. 비회원은 받을 수 없다.
 *
 * (프론트 먼저) 디자인에만 있는 값: tagLabel(위 작은 태그), sideNote(오른쪽 위 글씨),
 * footNote(아래 안내), subscriberOnly(구독자 전용)
 */
export type ShopCoupon = {
  shopCouponId: string;
  couponName: string;
  couponDescription: string | null;
  discountType: "AMOUNT" | "PERCENT";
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
  /** (임시) 받기. 받은 쿠폰 id 목록을 돌려준다 */
  claim(
    viewer: ShopViewer,
    shopUuid: string,
    shopCouponIds: string[]
  ): Promise<ApiResponse<string[]>>;
}
