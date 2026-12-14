import type { LiveViewer } from "@/service/live/detail/liveDetailPort";
import { gatewayClient } from "@/service/gatewayClient";

import type { LiveInteractionPort, LiveReservation } from "./liveInteractionPort";

function auth({ accessToken }: LiveViewer, deviceId?: string) {
  const headers: Record<string, string> = {};
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  if (deviceId) headers["X-Device-Id"] = deviceId;
  return { headers };
}

const live = (liveId: string) => `/api/v1/lives/${encodeURIComponent(liveId)}`;

/** POST .../coupon-claims 응답 (LiveCouponClaimResponse) */
type CouponClaimResponse = {
  results: { couponId: string; result: "ISSUED" | "ALREADY_ISSUED" | "LOCKED" }[];
};

/** 진짜 live-service. 경로·메서드는 백엔드 Controller 그대로 */
export const liveInteractionApi: LiveInteractionPort = {
  enter(viewer, liveId, deviceId) {
    return gatewayClient.post<{ sessionId: string; viewerCount: number }>(
      `${live(liveId)}/viewer-sessions`,
      undefined,
      auth(viewer, deviceId)
    );
  },
  heartbeat(viewer, liveId, deviceId) {
    return gatewayClient.put<{ viewerCount: number }>(
      `${live(liveId)}/viewer-sessions/me/heartbeat`,
      undefined,
      auth(viewer, deviceId)
    );
  },
  leave(viewer, liveId, deviceId) {
    return gatewayClient.delete<null>(`${live(liveId)}/viewer-sessions/me`, auth(viewer, deviceId));
  },
  reserve(viewer, liveId) {
    return gatewayClient.post<LiveReservation>(
      `${live(liveId)}/reservations`,
      undefined,
      auth(viewer)
    );
  },
  async cancelReservation(viewer, liveId) {
    // 성공하면 본문 없이 204 가 온다
    const response = await gatewayClient.delete<LiveReservation>(
      `${live(liveId)}/reservations/me`,
      auth(viewer)
    );
    if (response.status < 200 || response.status >= 300) return response;
    return { ...response, data: { liveId, isReserved: false, reservedAt: null } };
  },
  async claimCoupons(viewer, liveId, couponIds) {
    const response = await gatewayClient.post<CouponClaimResponse>(
      `${live(liveId)}/coupon-claims`,
      { couponIds },
      auth(viewer)
    );
    if (!response.data) return { ...response, data: null };
    const claimedCouponIds = response.data.results
      .filter((item) => item.result !== "LOCKED")
      .map((item) => item.couponId);
    if (claimedCouponIds.length === 0) {
      return { ...response, message: "아직 받을 수 있는 쿠폰이 없어요.", data: null };
    }
    return { ...response, data: { claimedCouponIds } };
  },
};
