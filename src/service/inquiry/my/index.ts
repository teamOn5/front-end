import { apiMode } from "@/lib/apiMode";

import { myInquiryApi } from "./myInquiryApi";
import { myInquiryMock } from "./myInquiryMock";
import type { MyInquiryPort } from "./myInquiryPort";

/** 사용자 1:1 문의 API 가 백엔드에 생기면 true 로 바꾼다 */
const MY_INQUIRY_API_READY = false;

export function myInquiryService(): MyInquiryPort {
  return apiMode() === "api" && MY_INQUIRY_API_READY ? myInquiryApi : myInquiryMock;
}
