import { mockOk } from "@/service/mockOk";

import { mockActiveCoupons } from "./couponDashboardData";
import type { CouponDashboardPort } from "./couponDashboardPort";

export const couponDashboardMock: CouponDashboardPort = {
  async getActiveCoupons() {
    return mockOk(mockActiveCoupons());
  },
};
