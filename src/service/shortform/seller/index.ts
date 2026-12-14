import { API_FALLBACK } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";

import { sellerShortformApi } from "./sellerShortformApi";
import { sellerShortformMock } from "./sellerShortformMock";
import type { SellerShortformPort } from "./sellerShortformPort";

/** API_MODE=api 면 실제 shortform-service (숫자 ID 의 조회·수정·공개·숨김만 실제) */
export function sellerShortformService(): SellerShortformPort {
  return apiMode() === "api" && !API_FALLBACK ? sellerShortformApi : sellerShortformMock;
}
