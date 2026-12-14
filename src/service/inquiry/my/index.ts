import { apiMode } from "@/lib/apiMode";

import { myInquiryApi } from "./myInquiryApi";
import { myInquiryMock } from "./myInquiryMock";
import type { MyInquiryPort } from "./myInquiryPort";

/** API_MODE=api 면 utility-service 문의 API, 아니면 가짜 */
export function myInquiryService(): MyInquiryPort {
  return apiMode() === "api" ? myInquiryApi : myInquiryMock;
}
