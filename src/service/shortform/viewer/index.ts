import { API_FALLBACK, canFallBack } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";

import { shortformViewerApi } from "./shortformViewerApi";
import { mockFeedCursorAfter, shortformViewerMock } from "./shortformViewerMock";
import type { ShortformSort, ShortformViewerPort } from "./shortformViewerPort";

/** shortform-service 의 Long id (가짜 데이터 ID "short-2001" 과 구분) */
const isBackendId = (shortformId: string) => /^\d+$/.test(shortformId);

/** 숫자 ID 는 실제 서버를 먼저 부르고 실패하면 가짜. 목록 · 피드 · 연관 상품은 API 가 없어 가짜 */
const withStandIn: ShortformViewerPort = {
  ...shortformViewerMock,
  async getDetail(viewer, shortformId) {
    if (!isBackendId(shortformId)) return shortformViewerMock.getDetail(viewer, shortformId);
    const real = await shortformViewerApi.getDetail(viewer, shortformId);
    if (!canFallBack(real)) return real;
    const made = await shortformViewerMock.getDetail(viewer, shortformId);
    return made.data ? made : real;
  },
  async getComments(viewer, shortformId, cursor) {
    if (!isBackendId(shortformId)) {
      return shortformViewerMock.getComments(viewer, shortformId, cursor);
    }
    return shortformViewerApi.getComments(viewer, shortformId, cursor);
  },
};

/**
 * API_MODE=api 면 실제 shortform-service (단건 조회 · 댓글만 실제, 나머지는 API 가 없어 가짜).
 * 숏폼은 좋아요·댓글 수가 바뀌고 로그인마다 달라서 캐시하지 않는다.
 */
export function shortformViewerService(): ShortformViewerPort {
  if (apiMode() !== "api") return shortformViewerMock;
  return API_FALLBACK ? withStandIn : shortformViewerApi;
}

/**
 * (임시) 피드 시작 위치. 피드 API 가 없어서 가짜 목록 순서로 이 숏폼 다음을 찾는다.
 * 피드 API 가 나오면 응답의 커서로 바꾼다.
 */
export function feedCursorAfter(shortformId: string, category: string | null, sort: ShortformSort) {
  // 진짜 모드는 피드 API 가 없어 다음 숏폼이 없다
  return apiMode() === "api" && !API_FALLBACK
    ? null
    : mockFeedCursorAfter(shortformId, category, sort);
}
