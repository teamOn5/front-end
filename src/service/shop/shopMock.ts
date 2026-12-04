import { mockOk } from "@/service/mockOk";
import { mockMyShops } from "./shopData";

import type { ShopPort } from "./shopPort";

export const shopMock: ShopPort = {
  async getMyShops() {
    return mockOk(mockMyShops);
  },
};
