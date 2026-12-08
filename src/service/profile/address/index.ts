import { apiMode } from "@/lib/apiMode";

import { addressApi } from "./addressApi";
import { addressMock } from "./addressMock";
import type { AddressPort } from "./addressPort";

/** 백엔드에 배송지 API 가 생기면 true 로 바꾼다. 그 전까지는 API_MODE=api 여도 가짜를 쓴다. */
const ADDRESS_API_READY = false;

export function addressService(): AddressPort {
  return apiMode() === "api" && ADDRESS_API_READY ? addressApi : addressMock;
}
