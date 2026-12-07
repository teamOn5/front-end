import { apiMode } from "@/lib/apiMode";

import { inquiryManageApi } from "./inquiryManageApi";
import { inquiryManageMock } from "./inquiryManageMock";
import type { InquiryManagePort } from "./inquiryManagePort";

/**
 * 문의를 맡을 서비스와 게이트웨이 경로가 정해지면 true 로 바꾼다.
 * 그 전까지는 API_MODE=api 여도 가짜 데이터를 쓴다.
 */
const INQUIRY_MANAGE_API_READY = false;

export function inquiryManageService(): InquiryManagePort {
  return apiMode() === "api" && INQUIRY_MANAGE_API_READY ? inquiryManageApi : inquiryManageMock;
}
