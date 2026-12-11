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
 * 진짜 category-service. 로그인 전이면 게이트웨이가 거절해 사이드바는 빈 목록이 된다.
 */
export const categoryApi: CategoryPort = {
  async getCategories(accessToken) {
    const response = await gatewayClient.get<CategoryResponse[]>("/api/v1/categories", {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
    });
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
