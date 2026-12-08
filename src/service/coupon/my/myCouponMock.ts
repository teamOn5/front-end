import { mockOk } from "@/service/mockOk";

import { MOCK_COUPON_SAVINGS, mockMyCoupons } from "./myCouponData";
import type { MyCouponPort } from "./myCouponPort";

export const myCouponMock: MyCouponPort = {
  async getMyCoupons(_viewer, { status, page, size }) {
    const all = mockMyCoupons(Date.now()).filter((coupon) => coupon.status === status);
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
  async getSavings() {
    return mockOk(MOCK_COUPON_SAVINGS);
  },
};
