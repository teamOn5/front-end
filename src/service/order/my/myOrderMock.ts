import { mockOk } from "@/service/mockOk";

import type { MyOrderPort } from "./myOrderPort";

export const myOrderMock: MyOrderPort = {
  async getSummary() {
    return mockOk({ inProgressCount: 2, preparingCount: 1, inDeliveryCount: 0, deliveredCount: 1 });
  },
};
