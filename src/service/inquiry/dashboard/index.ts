import { apiMode } from "@/lib/apiMode";
import { mockOk } from "@/service/mockOk";

import { inquiryDashboardMock } from "./inquiryDashboardMock";
import type { InquiryDashboardPort } from "./inquiryDashboardPort";

/** 문의 API 가 없어 0 건이다 */
const inquiryDashboardEmpty: InquiryDashboardPort = {
  async getPending() {
    return mockOk({ pendingCount: 0, averageResponseMinutes: 0, satisfactionRate: 0, items: [] });
  },
};

export function inquiryDashboardService(): InquiryDashboardPort {
  return apiMode() === "api" ? inquiryDashboardEmpty : inquiryDashboardMock;
}
