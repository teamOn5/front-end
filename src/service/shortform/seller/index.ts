import { API_FALLBACK, canFallBack } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";

import { sellerShortformApi } from "./sellerShortformApi";
import { sellerShortformMock } from "./sellerShortformMock";
import type { SellerShortformPort } from "./sellerShortformPort";

/** shortform-service 의 Long id (가짜 목록 ID 는 서버로 보내지 않는다) */
const isBackendId = (shortformId: string) => /^\d+$/.test(shortformId);

/** 숫자 ID 는 실제 서버(조회만 실패 시 가짜). 목록 API 는 없어서 가짜 */
const withStandIn: SellerShortformPort = {
  getShortforms: (request) => sellerShortformMock.getShortforms(request),
  async getShortform(request, id) {
    if (!isBackendId(id)) return sellerShortformMock.getShortform(request, id);
    const real = await sellerShortformApi.getShortform(request, id);
    if (!canFallBack(real)) return real;
    const made = await sellerShortformMock.getShortform(request, id);
    return made.data ? made : real;
  },
  update: (request, id, body) =>
    (isBackendId(id) ? sellerShortformApi : sellerShortformMock).update(request, id, body),
  publish: (request, id) =>
    (isBackendId(id) ? sellerShortformApi : sellerShortformMock).publish(request, id),
  hide: (request, id) =>
    (isBackendId(id) ? sellerShortformApi : sellerShortformMock).hide(request, id),
};

/** API_MODE=api 면 실제 shortform-service (숫자 ID 의 조회·수정·공개·숨김만 실제) */
export function sellerShortformService(): SellerShortformPort {
  if (apiMode() !== "api") return sellerShortformMock;
  return API_FALLBACK ? withStandIn : sellerShortformApi;
}
