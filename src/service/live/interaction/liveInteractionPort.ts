import type { LiveViewer } from "@/service/live/detail/liveDetailPort";
import type { ApiResponse } from "@/types/response/apiResponse";

/** LIVE-27 응답 (LiveReservationResponse) */
export type LiveReservation = { liveId: string; isReserved: boolean; reservedAt: string | null };

/** LIVE-26 결과 중 받은(이미 받은 것 포함) 쿠폰 ID */
export type LiveCouponClaim = { claimedCouponIds: string[] };

/**
 * 시청자가 라이브 안에서 하는 일 (live-service 의 liveview · livereservation · livecoupon)
 * 시청 세션 3개는 X-Device-Id 헤더(기기 구분 값)가 필요하다.
 */
export interface LiveInteractionPort {
  /** LIVE-20 POST /api/v1/lives/{liveId}/viewer-sessions (방송 중에만) */
  enter(viewer: LiveViewer, liveId: string, deviceId: string): Promise<ApiResponse<unknown>>;
  /** PUT /api/v1/lives/{liveId}/viewer-sessions/me/heartbeat (60초 안에 보내야 유지된다) */
  heartbeat(viewer: LiveViewer, liveId: string, deviceId: string): Promise<ApiResponse<unknown>>;
  /** LIVE-21 DELETE /api/v1/lives/{liveId}/viewer-sessions/me */
  leave(viewer: LiveViewer, liveId: string, deviceId: string): Promise<ApiResponse<null>>;
  /** LIVE-27 POST /api/v1/lives/{liveId}/reservations */
  reserve(viewer: LiveViewer, liveId: string): Promise<ApiResponse<LiveReservation>>;
  /** LIVE-28 DELETE /api/v1/lives/{liveId}/reservations/me */
  cancelReservation(viewer: LiveViewer, liveId: string): Promise<ApiResponse<LiveReservation>>;
  /** LIVE-26 POST /api/v1/lives/{liveId}/coupon-claims */
  claimCoupons(
    viewer: LiveViewer,
    liveId: string,
    couponIds: string[]
  ): Promise<ApiResponse<LiveCouponClaim>>;
}
