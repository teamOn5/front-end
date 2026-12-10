import { apiMode } from "@/lib/apiMode";
import { unsupported } from "@/service/unsupported";

import { orderDashboardMock } from "./orderDashboardMock";
import type { OrderDashboardPort } from "./orderDashboardPort";

const orderDashboardUnsupported: OrderDashboardPort = {
  async getDashboard() {
    return unsupported("매출·주문 통계는 아직 지원하지 않아요.");
  },
};

/**
 * order-service 에 대시보드 API 가 없다. api 모드는 "미지원", mock 모드만 가짜 데이터.
 * 진짜 API 가 나오면 orderDashboardApi.ts 를 만들어 바꾼다.
 */
export function orderDashboardService(): OrderDashboardPort {
  return apiMode() === "api" ? orderDashboardUnsupported : orderDashboardMock;
}
