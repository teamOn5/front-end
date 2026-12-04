import type { ApiResponse } from "@/types/response/apiResponse";

export type Category = {
  categoryId: number;
  name: string;
};

/** category-service. 사이드바 CATEGORIES 에 쓴다. */
export interface CategoryPort {
  getCategories(): Promise<ApiResponse<Category[]>>;
}
