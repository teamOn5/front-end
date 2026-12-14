import { mockOk } from "@/service/mockOk";

import type { LiveInteractionPort } from "./liveInteractionPort";

export const liveInteractionMock: LiveInteractionPort = {
  async enter() {
    return mockOk(null);
  },
  async heartbeat() {
    return mockOk(null);
  },
  async leave() {
    return mockOk(null);
  },
  async reserve(_viewer, liveId) {
    return mockOk({ liveId, isReserved: true, reservedAt: new Date().toISOString() });
  },
  async cancelReservation(_viewer, liveId) {
    return mockOk({ liveId, isReserved: false, reservedAt: null });
  },
  async claimCoupons(_viewer, _liveId, couponIds) {
    return mockOk({ claimedCouponIds: couponIds });
  },
};
