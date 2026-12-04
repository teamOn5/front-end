import { mockOk } from "@/service/mockOk";
import { mockCartSummary } from "./cartData";

import type { CartPort } from "./cartPort";

export const cartMock: CartPort = {
  async getSummary() {
    return mockOk(mockCartSummary);
  },
};
