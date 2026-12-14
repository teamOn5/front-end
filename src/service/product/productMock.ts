import { mockOk } from "@/service/mockOk";

import { mockBestsellers } from "./productData";
import type { ProductPort } from "./productPort";

export const productMock: ProductPort = {
  async getBestsellers() {
    return mockOk(mockBestsellers);
  },
};
