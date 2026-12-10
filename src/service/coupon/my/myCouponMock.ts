import { mockOk } from "@/service/mockOk";
import { hasMockSamples } from "@/service/mockSampleAccount";

import { MOCK_COUPON_SAVINGS, mockMyCoupons } from "./myCouponData";
import type { MyCouponPort } from "./myCouponPort";

export const myCouponMock: MyCouponPort = {
  async getMyCoupons(viewer, { status, page, size }) {
    const all = (hasMockSamples(viewer.accountUuid) ? mockMyCoupons(Date.now()) : []).filter(
      (coupon) => coupon.status === status
    );
    const content = all.slice(page * size, page * size + size);
    const totalPages = Math.max(1, Math.ceil(all.length / size));
    return mockOk({
      content,
      page,
      size,
      totalElements: all.length,
      totalPages,
      hasNext: page + 1 < totalPages,
    });
  },
  async getSavings(viewer) {
    if (!hasMockSamples(viewer.accountUuid)) {
      return mockOk({ monthSavedAmount: 0, previousMonthSavedAmount: 0, trend: [0, 0, 0, 0, 0] });
    }
    return mockOk(MOCK_COUPON_SAVINGS);
  },
};
