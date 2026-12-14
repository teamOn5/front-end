import { apiMode } from "@/lib/apiMode";

import { inquiryMediaApi } from "./inquiryMediaApi";
import { inquiryMediaMock } from "./inquiryMediaMock";
import type { InquiryMediaPort } from "./inquiryMediaPort";

export function inquiryMediaService(): InquiryMediaPort {
  return apiMode() === "api" ? inquiryMediaApi : inquiryMediaMock;
}
