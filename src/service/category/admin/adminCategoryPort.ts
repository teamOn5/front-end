import type { ApiResponse } from "@/types/response/apiResponse";

/**
 * 관리자 카테고리 관리 — category-service AdminCategoryController (관리자 토큰 필요)
 * - GET    /api/v1/admin/categories?status=          목록 (ACTIVE / INACTIVE / 전체)
 * - POST   /api/v1/admin/categories                  등록 { categoryName, displayOrder }
 * - GET    /api/v1/admin/categories/{categoryUuid}   상세
 * - PUT    /api/v1/admin/categories/{categoryUuid}   수정 { categoryName, displayOrder }
 * - PATCH  /api/v1/admin/categories/{categoryUuid}/status  사용 여부 { status }
 * - DELETE /api/v1/admin/categories/{categoryUuid}   삭제
 */

export type CategoryStatus = "ACTIVE" | "INACTIVE";

export const CATEGORY_STATUS_LABEL: Record<CategoryStatus, string> = {
  ACTIVE: "사용 중",
  INACTIVE: "사용 안 함",
};

/** category-service CategoryResponse */
export type AdminCategory = {
  categoryId: number;
  categoryUuid: string;
  parentCategoryId: number | null;
  categoryName: string;
  depth: number;
  displayOrder: number;
  status: CategoryStatus;
  version: number | null;
  createdAt: string;
  updatedAt: string;
};

export type AdminCategoryBody = {
  categoryName: string;
  displayOrder: number;
};

export const CATEGORY_NAME_MAX = 50;

export interface AdminCategoryPort {
  getCategories(
    accessToken: string | null,
    status?: CategoryStatus
  ): Promise<ApiResponse<AdminCategory[]>>;
  getCategory(
    accessToken: string | null,
    categoryUuid: string
  ): Promise<ApiResponse<AdminCategory>>;
  createCategory(
    accessToken: string | null,
    body: AdminCategoryBody
  ): Promise<ApiResponse<AdminCategory>>;
  updateCategory(
    accessToken: string | null,
    categoryUuid: string,
    body: AdminCategoryBody
  ): Promise<ApiResponse<AdminCategory>>;
  changeStatus(
    accessToken: string | null,
    categoryUuid: string,
    status: CategoryStatus
  ): Promise<ApiResponse<AdminCategory>>;
  deleteCategory(accessToken: string | null, categoryUuid: string): Promise<ApiResponse<null>>;
}
