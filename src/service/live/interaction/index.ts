import { apiMode } from "@/lib/apiMode";

import { liveInteractionApi } from "./liveInteractionApi";
import { liveInteractionMock } from "./liveInteractionMock";
import type { LiveInteractionPort } from "./liveInteractionPort";

/**
 * 백엔드에 만들어진 API 만 진짜로 부른다. 완료되면 true 로 바꾼다.
 * LIVE-27 예약만 완료, 나머지(입장·퇴장·예약 취소·쿠폰 받기)는 시작 전이다.
 */
const READY = {
  viewerSession: false, // LIVE-20, 21
  reserve: true, // LIVE-27
  cancelReservation: false, // LIVE-28
  claimCoupons: false, // LIVE-26
};

export function liveInteractionService(): LiveInteractionPort {
  if (apiMode() !== "api") return liveInteractionMock;
  const pick = (ready: boolean) => (ready ? liveInteractionApi : liveInteractionMock);
  return {
    enter: pick(READY.viewerSession).enter,
    leave: pick(READY.viewerSession).leave,
    reserve: pick(READY.reserve).reserve,
    cancelReservation: pick(READY.cancelReservation).cancelReservation,
    claimCoupons: pick(READY.claimCoupons).claimCoupons,
  };
}
