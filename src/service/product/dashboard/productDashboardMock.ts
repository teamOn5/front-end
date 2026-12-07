import { mockOk } from "@/service/mockOk";

import { mockProductDashboard } from "./productDashboardData";
import type { ProductDashboardPort } from "./productDashboardPort";

export const productDashboardMock: ProductDashboardPort = {
  async getDashboard() {
    return mockOk(mockProductDashboard);
  },
};
