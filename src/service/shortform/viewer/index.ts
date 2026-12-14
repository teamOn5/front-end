import { API_FALLBACK } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";

import { shortformViewerApi } from "./shortformViewerApi";
import { mockFeedCursorAfter, shortformViewerMock } from "./shortformViewerMock";
import type { ShortformSort, ShortformViewerPort } from "./shortformViewerPort";

/**
 * API_MODE=api 면 실제 shortform-service (단건 조회만 실제, 나머지는 API 가 없어 가짜).
 * 숏폼은 좋아요·댓글 수가 바뀌고 로그인마다 달라서 캐시하지 않는다.
 */
export function shortformViewerService(): ShortformViewerPort {
  return apiMode() === "api" && !API_FALLBACK ? shortformViewerApi : shortformViewerMock;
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
