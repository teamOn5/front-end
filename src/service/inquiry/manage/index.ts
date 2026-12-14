import { apiMode } from "@/lib/apiMode";

import { inquiryManageApi } from "./inquiryManageApi";
import { inquiryManageMock } from "./inquiryManageMock";
import type { InquiryManagePort } from "./inquiryManagePort";

/** API_MODE=api 면 utility-service 문의 API, 아니면 가짜 */
export function inquiryManageService(): InquiryManagePort {
  return apiMode() === "api" ? inquiryManageApi : inquiryManageMock;
}
