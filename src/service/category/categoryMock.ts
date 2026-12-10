import { mockOk } from "@/service/mockOk";
import { mockCategories } from "./categoryData";

import type { CategoryPort } from "./categoryPort";

export const categoryMock: CategoryPort = {
  async getCategories() {
    return mockOk(mockCategories);
  },

  async getCategory(categoryUuid) {
    const found = mockCategories.find(
      (category) => (category.categoryUuid ?? String(category.categoryId)) === categoryUuid
    );
    if (found) return mockOk(found);
    return {
      status: 404,
      code: "CATEGORY4040",
      message: "카테고리를 찾을 수 없습니다.",
      data: null,
      errors: null,
    };
  },
};
