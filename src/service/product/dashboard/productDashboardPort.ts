import type { ApiResponse } from "@/types/response/apiResponse";

/** 판매자 대시보드의 상품 숫자. (임시) product-service 에 API 가 아직 없다. */
export type ProductDashboard = {
  /** 오늘 많이 팔린 상품 (1위부터) */
  topProducts: {
    productId: string;
    rank: number;
    categoryName: string;
    name: string;
    price: number;
    stock: number;
    /** 안전재고보다 적으면 true (품절 임박) */
    lowStock: boolean;
    soldCount: number;
    revenue: number;
  }[];
  /** 카테고리별 매출 비중 (오늘 누적, 큰 순) */
  categoryShare: { categoryName: string; ratio: number; amount: number }[];
  /** 안전재고보다 적은 상품 수 */
  lowStockCount: number;
  /** 다시 주문(리오더)을 추천하는 상품 수 */
  reorderSuggestionCount: number;
};

export type ProductDashboardRequest = { shopUuid: string; accessToken: string | null };

export interface ProductDashboardPort {
  getDashboard(request: ProductDashboardRequest): Promise<ApiResponse<ProductDashboard>>;
}
