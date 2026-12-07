import { apiMode } from "@/lib/apiMode";

import { inquiryMediaApi } from "./inquiryMediaApi";
import { inquiryMediaMock } from "./inquiryMediaMock";
import type { InquiryMediaPort } from "./inquiryMediaPort";

/**
 * 백엔드에 업로드 API 가 생기면 true 로 바꾼다. 그 전까지는 API_MODE=api 여도 가짜 업로드를 쓴다.
 */
const INQUIRY_MEDIA_API_READY = false;

export function inquiryMediaService(): InquiryMediaPort {
  return apiMode() === "api" && INQUIRY_MEDIA_API_READY ? inquiryMediaApi : inquiryMediaMock;
}
