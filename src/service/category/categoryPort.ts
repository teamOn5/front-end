import type { ApiResponse } from "@/types/response/apiResponse";

export type Category = {
  categoryId: number;
  name: string;
  /** category-service categoryUuid (가짜 데이터에는 없다) */
  categoryUuid?: string;
  parentCategoryId?: number | null;
  depth?: number;
  displayOrder?: number;
};

/**
 * category-service (CategoryController, 활성 카테고리만)
 * - GET /api/v1/categories                 목록
 * - GET /api/v1/categories/{categoryUuid}  상세
 * 사이드바 CATEGORIES 에 쓴다.
 */
export interface CategoryPort {
  /** 게이트웨이가 카테고리 조회에도 로그인을 요구해서 토큰이 있으면 보낸다 */
  getCategories(accessToken?: string | null): Promise<ApiResponse<Category[]>>;
  getCategory(categoryUuid: string): Promise<ApiResponse<Category>>;
}
