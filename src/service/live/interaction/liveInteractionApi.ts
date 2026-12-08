import type { LiveViewer } from "@/service/live/detail/liveDetailPort";
import { gatewayClient } from "@/service/gatewayClient";

import type { LiveCouponClaim, LiveInteractionPort, LiveReservation } from "./liveInteractionPort";

function auth({ accessToken }: LiveViewer) {
  return { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined };
}

const live = (liveId: string) => `/api/v1/lives/${encodeURIComponent(liveId)}`;

/** 진짜 live-service. 경로는 LIVE API 목록 그대로 */
export const liveInteractionApi: LiveInteractionPort = {
  enter(viewer, liveId) {
    return gatewayClient.post<null>(`${live(liveId)}/viewer-sessions`, undefined, auth(viewer));
  },
  leave(viewer, liveId) {
    return gatewayClient.delete<null>(`${live(liveId)}/viewer-sessions/me`, auth(viewer));
  },
  reserve(viewer, liveId) {
    return gatewayClient.post<LiveReservation>(
      `${live(liveId)}/reservations`,
      undefined,
      auth(viewer)
    );
  },
  cancelReservation(viewer, liveId) {
    return gatewayClient.delete<LiveReservation>(`${live(liveId)}/reservations/me`, auth(viewer));
  },
  claimCoupons(viewer, liveId, couponIds) {
    // (임시) 요청 본문은 명세가 나오면 맞춘다
    return gatewayClient.post<LiveCouponClaim>(
      `${live(liveId)}/coupon-claims`,
      { couponIds },
      auth(viewer)
    );
  },
};
