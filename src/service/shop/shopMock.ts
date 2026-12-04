import { mockOk } from "@/mocks/apiResponse";
import { mockMyShops } from "@/mocks/shops";

import type { ShopPort } from "./shopPort";

export const shopMock: ShopPort = {
  async getMyShops() {
    return mockOk(mockMyShops);
  },
};
