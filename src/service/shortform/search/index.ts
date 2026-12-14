import { API_FALLBACK } from "@/lib/apiFallback";
import { cacheLife, cacheTag } from "next/cache";

import { emptySearchPage, type SearchPage, type SearchRequest } from "@/service/search/searchTypes";

import { apiMode } from "@/lib/apiMode";
import { mockOk } from "@/service/mockOk";

import { shortformSearchMock } from "./shortformSearchMock";
import type { ShortformSearchItem, ShortformSearchPort } from "./shortformSearchPort";

/**
 * (임시) shortform-service 에 검색 API 가 없어서 가짜 데이터만 쓴다.
 * 진짜 API 가 나오면 shortformSearchApi.ts 를 만들고 apiMode() === "api" 일 때 그것을 돌려준다
 * (service/live/search/index.ts 와 같은 방식).
 */
export function shortformSearchService(): ShortformSearchPort {
  // 숏폼 검색 API 가 없다 → 대체 데이터를 켠 동안은 예시 숏폼에서 찾고, 끄면 결과 없음
  return apiMode() === "api" && !API_FALLBACK
    ? { search: async () => mockOk(emptySearchPage<ShortformSearchItem>()) }
    : shortformSearchMock;
}

/** 같은 검색어·정렬·페이지면 같은 결과라서 잠깐 캐시한다. */
export async function getCachedShortformSearch(
  request: SearchRequest
): Promise<SearchPage<ShortformSearchItem>> {
  "use cache";
  cacheTag("search-shorts");
  cacheLife("minutes");

  const response = await shortformSearchService().search(request);
  return response.data ?? emptySearchPage();
}
