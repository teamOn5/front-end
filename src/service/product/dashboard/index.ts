import { apiMode } from "@/lib/apiMode";
import { mockOk } from "@/service/mockOk";

import { productDashboardMock } from "./productDashboardMock";
import type { ProductDashboardPort } from "./productDashboardPort";

/** 상품 판매 통계 API 가 없어 비어 있다 */
const productDashboardEmpty: ProductDashboardPort = {
  async getDashboard() {
    return mockOk({
      topProducts: [],
      categoryShare: [],
      lowStockCount: 0,
      reorderSuggestionCount: 0,
    });
  },
};

export function productDashboardService(): ProductDashboardPort {
  return apiMode() === "api" ? productDashboardEmpty : productDashboardMock;
}
