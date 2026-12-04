import { mockOk } from "@/mocks/apiResponse";
import { mockCategories } from "@/mocks/categories";

import type { CategoryPort } from "./categoryPort";

export const categoryMock: CategoryPort = {
  async getCategories() {
    return mockOk(mockCategories);
  },
};
