import { apiMode } from "@/lib/apiMode";
import { unsupportedPort } from "@/service/unsupported";

import { myInquiryMock } from "./myInquiryMock";
import type { MyInquiryPort } from "./myInquiryPort";

/** 백엔드에 API 가 없다. API_MODE=api 에서는 가짜 데이터를 섞지 않는다 */
export function myInquiryService(): MyInquiryPort {
  return apiMode() === "api"
    ? unsupportedPort<MyInquiryPort>("1:1 문의 기능은 아직 서버가 없어요.")
    : myInquiryMock;
}
