import { apiMode } from "@/lib/apiMode";

import { inquiryManageApi } from "../manage/inquiryManageApi";
import { inquiryDashboardMock } from "./inquiryDashboardMock";
import type { InquiryDashboardPort } from "./inquiryDashboardPort";

/** 대시보드의 미답변 문의는 문의 목록·요약에서 만든다. 만족도는 백엔드에 없어 null */
const inquiryDashboardApi: InquiryDashboardPort = {
  async getPending(request) {
    const [list, summary] = await Promise.all([
      inquiryManageApi.getInquiries(request, { status: "WAITING", type: "ALL", page: 0, size: 3 }),
      inquiryManageApi.getSummary(request),
    ]);
    if (!list.data || !summary.data) {
      return { ...(list.data ? summary : list), data: null };
    }
    return {
      ...list,
      data: {
        pendingCount: summary.data.waitingCount,
        averageResponseMinutes: summary.data.averageResponseMinutes,
        satisfactionRate: null,
        items: list.data.content.map((item) => ({
          inquiryId: item.inquiryId,
          // 백엔드에 고객 이름이 없다. 카드가 뒤에 "고객"을 붙인다
          customerName: "",
          content: item.title || item.content,
          createdAt: item.createdAt,
        })),
      },
    };
  },
};

export function inquiryDashboardService(): InquiryDashboardPort {
  return apiMode() === "api" ? inquiryDashboardApi : inquiryDashboardMock;
}
