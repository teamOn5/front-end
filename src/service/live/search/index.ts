import { readsFallback } from "@/lib/apiFallback";
import { cacheLife, cacheTag } from "next/cache";

import { apiMode } from "@/lib/apiMode";
import { emptySearchPage, type SearchPage, type SearchRequest } from "@/service/search/searchTypes";

import { liveSearchApi } from "./liveSearchApi";
import { liveSearchMock } from "./liveSearchMock";
import type { LiveSearchItem, LiveSearchPort } from "./liveSearchPort";

/** API_MODE=api 면 진짜 live-service, 아니면 가짜 데이터 */
export function liveSearchService(): LiveSearchPort {
  return apiMode() === "api" ? readsFallback(liveSearchApi, liveSearchMock) : liveSearchMock;
}

/** 라이브 검색. 같은 검색어·정렬·페이지면 같은 결과라서 잠깐 캐시한다. */
export async function getCachedLiveSearch(
  request: SearchRequest
): Promise<SearchPage<LiveSearchItem>> {
  "use cache";
  cacheTag("search-lives");
  cacheLife("minutes");

  const response = await liveSearchService().search(request);
  return response.data ?? emptySearchPage();
}
