import type { ApiResponse } from "@/types/response/apiResponse";

/**
 * 진행 중 쿠폰 (발급 중인 쿠폰만).
 * coupon-service GET /api/v1/seller/coupons/shops/{shopId}?status=ISSUING
 */
export type ActiveCoupon = {
  couponId: string;
  name: string;
  issuedCount: number;
  /** null = 수량 무제한 */
  totalCount: number | null;
  /** 발급 마감 시각 (ISO). 없으면 상시 */
  endsAt: string | null;
};

export type CouponDashboardRequest = { shopUuid: string; accessToken: string | null };

export interface CouponDashboardPort {
  getActiveCoupons(request: CouponDashboardRequest): Promise<ApiResponse<ActiveCoupon[]>>;
}
