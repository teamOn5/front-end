import { gatewayClient } from "@/service/gatewayClient";

import type { Category, CategoryPort } from "./categoryPort";

/** category-service CategoryResponse */
type CategoryResponse = {
  categoryId: number;
  categoryUuid: string;
  parentCategoryId: number | null;
  categoryName: string;
  depth: number;
  displayOrder: number;
  status: string;
};

function toCategory(category: CategoryResponse): Category {
  return {
    categoryId: category.categoryId,
    name: category.categoryName,
    categoryUuid: category.categoryUuid,
    parentCategoryId: category.parentCategoryId,
    depth: category.depth,
    displayOrder: category.displayOrder,
  };
}

/**
 * 진짜 category-service. 사이드바는 캐시해서 쓰므로 로그인 토큰 없이 부른다.
 * (게이트웨이가 토큰을 요구하면 실패 → 사이드바는 빈 목록)
 */
export const categoryApi: CategoryPort = {
  async getCategories() {
    const response = await gatewayClient.get<CategoryResponse[]>("/api/v1/categories");
    const list = (response.data ?? [])
      .slice()
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map(toCategory);
    return { ...response, data: response.data ? list : null };
  },

  async getCategory(categoryUuid) {
    const response = await gatewayClient.get<CategoryResponse>(
      `/api/v1/categories/${encodeURIComponent(categoryUuid)}`
    );
    return { ...response, data: response.data ? toCategory(response.data) : null };
  },
};
