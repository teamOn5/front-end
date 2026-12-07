import { inquiryDashboardMock } from "./inquiryDashboardMock";
import type { InquiryDashboardPort } from "./inquiryDashboardPort";

/**
 * (임시) 문의 API 가 정해지지 않아서 가짜 데이터만 쓴다.
 * 진짜 API 가 나오면 inquiryDashboardApi.ts 를 만들고 apiMode() === "api" 일 때 돌려준다
 * (service/shop/dashboard/index.ts 와 같은 방식).
 */
export function inquiryDashboardService(): InquiryDashboardPort {
  return inquiryDashboardMock;
}
