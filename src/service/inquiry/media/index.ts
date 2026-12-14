import { apiMode } from "@/lib/apiMode";
import { unsupportedPort } from "@/service/unsupported";

import { inquiryMediaMock } from "./inquiryMediaMock";
import type { InquiryMediaPort } from "./inquiryMediaPort";

/** 백엔드에 API 가 없다. API_MODE=api 에서는 가짜 데이터를 섞지 않는다 */
export function inquiryMediaService(): InquiryMediaPort {
  return apiMode() === "api"
    ? unsupportedPort<InquiryMediaPort>("문의 파일 첨부는 아직 서버가 없어요.")
    : inquiryMediaMock;
}
