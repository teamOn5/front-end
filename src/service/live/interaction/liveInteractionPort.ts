import type { LiveViewer } from "@/service/live/detail/liveDetailPort";
import type { ApiResponse } from "@/types/response/apiResponse";

/** LIVE-27 응답 (LiveReservationResponse) */
export type LiveReservation = { liveId: string; isReserved: boolean; reservedAt: string | null };

/** (임시) LIVE-26 응답. 명세가 나오면 필드 이름을 맞춘다 */
export type LiveCouponClaim = { claimedCouponIds: string[] };

/**
 * 시청자가 라이브 안에서 하는 일 (live-service 의 liveview · livereservation · livecoupon)
 * 경로는 LIVE API 목록 그대로 쓴다.
 */
export interface LiveInteractionPort {
  /** LIVE-20 POST /api/v1/lives/{live_id}/viewer-sessions (시작 전) */
  enter(viewer: LiveViewer, liveId: string): Promise<ApiResponse<null>>;
  /** LIVE-21 DELETE /api/v1/lives/{live_id}/viewer-sessions/me (시작 전) */
  leave(viewer: LiveViewer, liveId: string): Promise<ApiResponse<null>>;
  /** LIVE-27 POST /api/v1/lives/{liveId}/reservations (완료) */
  reserve(viewer: LiveViewer, liveId: string): Promise<ApiResponse<LiveReservation>>;
  /** LIVE-28 DELETE /api/v1/lives/{live_id}/reservations/me (시작 전) */
  cancelReservation(viewer: LiveViewer, liveId: string): Promise<ApiResponse<LiveReservation>>;
  /** LIVE-26 POST /api/v1/lives/{live_id}/coupon-claims (시작 전) */
  claimCoupons(
    viewer: LiveViewer,
    liveId: string,
    couponIds: string[]
  ): Promise<ApiResponse<LiveCouponClaim>>;
}
