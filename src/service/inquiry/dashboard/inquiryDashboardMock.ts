import { mockOk } from "@/service/mockOk";

import { mockPendingInquiries } from "./inquiryDashboardData";
import type { InquiryDashboardPort } from "./inquiryDashboardPort";

export const inquiryDashboardMock: InquiryDashboardPort = {
  async getPending() {
    return mockOk(mockPendingInquiries());
  },
};
