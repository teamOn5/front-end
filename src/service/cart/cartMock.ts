import { mockOk } from "@/mocks/apiResponse";
import { mockCartSummary } from "@/mocks/cart";

import type { CartPort } from "./cartPort";

export const cartMock: CartPort = {
  async getSummary() {
    return mockOk(mockCartSummary);
  },
};
