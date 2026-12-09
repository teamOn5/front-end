import { gatewayClient } from "@/service/gatewayClient";
import type { ShortformResponse } from "@/service/shortform/viewer/shortformViewerPort";
import type { ApiResponse } from "@/types/response/apiResponse";

import { sellerShortformMock } from "./sellerShortformMock";
import type { SellerShortformPort, SellerShortformRequest } from "./sellerShortformPort";

const BASE = "/api/shortforms";

function auth({ accessToken }: SellerShortformRequest) {
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;
}

/** shortform-service 의 Long id 만 백엔드로 보낸다 (가짜 목록 ID 는 가짜 구현으로) */
const isBackendId = (shortformId: string) => /^\d+$/.test(shortformId);

const path = (shortformId: string, suffix = "") =>
  `${BASE}/${encodeURIComponent(shortformId)}${suffix}`;

/** 응답 본문(ShortformResponse)은 화면이 다시 읽으므로 성공 여부만 돌려준다 */
function done(response: ApiResponse<ShortformResponse>): ApiResponse<null> {
  return { ...response, data: null };
}

/**
 * 진짜 shortform-service (게이트웨이 경유).
 * - 실제: 단건 조회 · 수정(PATCH) · 공개(publish) · 숨김(hide) — 숫자 ID 일 때
 * - (임시) 가짜: 내 숏폼 목록 (판매자 목록 API 없음)
 */
export const sellerShortformApi: SellerShortformPort = {
  getShortforms: (request) => sellerShortformMock.getShortforms(request),

  async getShortform(request, shortformId) {
    if (!isBackendId(shortformId)) return sellerShortformMock.getShortform(request, shortformId);
    const response = await gatewayClient.get<ShortformResponse>(path(shortformId), {
      headers: auth(request),
      timeout: 8000,
    });
    if (!response.data) return { ...response, data: null };
    const body = response.data;
    // 응답에 없는 값(해시태그·카테고리·연결 상품·영상 주소)은 비워 둔다
    return {
      ...response,
      data: {
        shortformId: String(body.id),
        status: body.status,
        durationSeconds: body.durationSeconds,
        title: body.title,
        description: body.description ?? "",
        hashtags: [],
        categoryPath: [],
        products: [],
        videoUrl: null,
        thumbnailUrl: null,
      },
    };
  },

  async update(request, shortformId, body) {
    if (!isBackendId(shortformId)) return sellerShortformMock.update(request, shortformId, body);
    return done(
      await gatewayClient.patch<ShortformResponse>(path(shortformId), body, {
        headers: auth(request),
      })
    );
  },

  async publish(request, shortformId) {
    if (!isBackendId(shortformId)) return sellerShortformMock.publish(request, shortformId);
    return done(
      await gatewayClient.post<ShortformResponse>(path(shortformId, "/publish"), undefined, {
        headers: auth(request),
      })
    );
  },

  async hide(request, shortformId) {
    if (!isBackendId(shortformId)) return sellerShortformMock.hide(request, shortformId);
    return done(
      await gatewayClient.post<ShortformResponse>(path(shortformId, "/hide"), undefined, {
        headers: auth(request),
      })
    );
  },
};
