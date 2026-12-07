import { orderDashboardMock } from "./orderDashboardMock";
import type { OrderDashboardPort } from "./orderDashboardPort";

/**
 * (임시) order-service 에 대시보드 API 가 없어서 가짜 데이터만 쓴다.
 * 진짜 API 가 나오면 orderDashboardApi.ts 를 만들고 apiMode() === "api" 일 때 돌려준다
 * (service/shop/dashboard/index.ts 와 같은 방식).
 */
export function orderDashboardService(): OrderDashboardPort {
  return orderDashboardMock;
}
