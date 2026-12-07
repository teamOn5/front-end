import type { ApiResponse } from "@/types/response/apiResponse";

/**
 * 진행 중 쿠폰 (발급 중인 쿠폰만).
 * (임시) coupon-service 판매자 쿠폰 목록(GET /api/v1/seller/shops/{shopId}/coupons)은 있지만
 * 게이트웨이 경로가 아직 없어서 가짜 데이터를 쓴다.
 */
export type ActiveCoupon = {
  couponId: string;
  name: string;
  issuedCount: number;
  totalCount: number;
  /** 발급 마감 시각 (ISO). 없으면 상시 */
  endsAt: string | null;
};

export type CouponDashboardRequest = { shopUuid: string; accessToken: string | null };

export interface CouponDashboardPort {
  getActiveCoupons(request: CouponDashboardRequest): Promise<ApiResponse<ActiveCoupon[]>>;
}
