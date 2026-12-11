import { apiMode } from "@/lib/apiMode";
import { mockOk } from "@/service/mockOk";
import { unsupported } from "@/service/unsupported";

import { inquiryManageMock } from "./inquiryManageMock";
import type { InquiryManagePort } from "./inquiryManagePort";

const UNSUPPORTED = "고객 문의 기능은 아직 서버가 없어요.";

/** 문의 API 가 없어 목록은 0 건, 답변은 지원하지 않는다 */
const inquiryManageEmpty: InquiryManagePort = {
  async getInquiries(_request, query) {
    return mockOk({
      content: [],
      page: 0,
      size: query.size,
      totalElements: 0,
      totalPages: 0,
      hasNext: false,
      statusCounts: { ALL: 0, WAITING: 0, ANSWERED: 0 },
    });
  },
  async getSummary() {
    return mockOk({
      waitingCount: 0,
      averageResponseMinutes: 0,
      oldestWaitingMinutes: 0,
      todayReceived: 0,
      todayReceivedDiff: 0,
      todayAnswered: 0,
    });
  },
  async getInquiry() {
    return unsupported(UNSUPPORTED);
  },
  async reply() {
    return unsupported(UNSUPPORTED);
  },
};

export function inquiryManageService(): InquiryManagePort {
  return apiMode() === "api" ? inquiryManageEmpty : inquiryManageMock;
}
