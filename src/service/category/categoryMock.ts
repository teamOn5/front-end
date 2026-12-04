import { mockOk } from "@/service/mockOk";
import { mockCategories } from "./categoryData";

import type { CategoryPort } from "./categoryPort";

export const categoryMock: CategoryPort = {
  async getCategories() {
    return mockOk(mockCategories);
  },
};
