import { mockOk } from "@/service/mockOk";

import { mockOrderDashboard } from "./orderDashboardData";
import type { OrderDashboardPort } from "./orderDashboardPort";

export const orderDashboardMock: OrderDashboardPort = {
  async getDashboard() {
    return mockOk(mockOrderDashboard());
  },
};
