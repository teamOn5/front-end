import { apiMode } from "@/lib/apiMode";
import { mockOk } from "@/service/mockOk";

import { orderDashboardMock } from "./orderDashboardMock";
import type { OrderDashboardPort } from "./orderDashboardPort";

/** order-service 에 대시보드 API 가 없어 모두 0 이다 */
const orderDashboardEmpty: OrderDashboardPort = {
  async getDashboard() {
    const today = Date.now();
    return mockOk({
      todaySales: {
        amount: 0,
        changeRate: 0,
        settlementAmount: 0,
        averageOrderValue: 0,
        trend: [0, 0, 0, 0, 0, 0, 0],
      },
      newOrders: { paid: 0, preparing: 0, canceled: 0 },
      weeklySales: Array.from({ length: 7 }, (_, index) => ({
        date: new Date(today - (6 - index) * 86_400_000 + 9 * 3_600_000).toISOString().slice(0, 10),
        amount: 0,
        previousAmount: 0,
        hadLive: false,
      })),
      settlementRate: 0,
      hourlyOrders: [9, 12, 15, 18, 21].map((hour) => ({ hour, count: 0 })),
      maxConcurrentViewers: 0,
      pipeline: { paid: 0, preparing: 0, shipping: 0, delivered: 0, claimRequested: 0 },
      invoicePendingCount: 0,
    });
  },
};

export function orderDashboardService(): OrderDashboardPort {
  return apiMode() === "api" ? orderDashboardEmpty : orderDashboardMock;
}
