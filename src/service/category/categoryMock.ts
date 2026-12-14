import { mockOk } from "@/service/mockOk";

import { adminCategoryMock } from "./admin/adminCategoryMock";
import { mockCategories } from "./categoryData";

import type { CategoryPort } from "./categoryPort";

export const categoryMock: CategoryPort = {
  // 관리자 화면에서 등록 · 수정 · 중지한 내용이 사용자 화면에도 보이게 같은 저장소를 읽는다
  async getCategories(accessToken) {
    const { data } = await adminCategoryMock.getCategories(accessToken ?? null, "ACTIVE");
    return mockOk(
      (data ?? []).map((category) => {
        const seed = mockCategories.find((entry) => entry.categoryId === category.categoryId);
        return {
          ...seed,
          categoryId: category.categoryId,
          name: category.categoryName,
          categoryUuid: seed ? seed.categoryUuid : category.categoryUuid,
          parentCategoryId: category.parentCategoryId,
          depth: category.depth,
          displayOrder: category.displayOrder,
        };
      })
    );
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
