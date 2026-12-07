import { productDashboardMock } from "./productDashboardMock";
import type { ProductDashboardPort } from "./productDashboardPort";

/**
 * (임시) product-service 에 API 가 없어서 가짜 데이터만 쓴다.
 * 진짜 API 가 나오면 productDashboardApi.ts 를 만들고 apiMode() === "api" 일 때 돌려준다
 * (service/shop/dashboard/index.ts 와 같은 방식).
 */
export function productDashboardService(): ProductDashboardPort {
  return productDashboardMock;
}
