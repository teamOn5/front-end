import type { ApiResponse } from "@/types/response/apiResponse";

/**
 * 답변을 기다리는 고객 1:1 문의.
 * (임시) 문의를 맡을 서비스와 API 가 아직 정해지지 않아 가짜 데이터를 쓴다.
 */
export type PendingInquiries = {
  /** 답변 안 한 문의 수 */
  pendingCount: number;
  /** 평균 응답 시간(분) */
  averageResponseMinutes: number;
  /** 문의 처리 만족도(%) */
  satisfactionRate: number | null;
  /** 최근 문의 (최신 순) */
  items: {
    inquiryId: string;
    /** 가려진 고객 이름. 예: "최*윤" */
    customerName: string;
    content: string;
    createdAt: string;
  }[];
};

export type InquiryDashboardRequest = { shopUuid: string; accessToken: string | null };

export interface InquiryDashboardPort {
  getPending(request: InquiryDashboardRequest): Promise<ApiResponse<PendingInquiries>>;
}
