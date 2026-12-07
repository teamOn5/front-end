import { cacheLife, cacheTag } from "next/cache";

import { emptySearchPage, type SearchPage, type SearchRequest } from "@/service/search/searchTypes";

import { shopSearchMock } from "./shopSearchMock";
import type { ShopSearchItem, ShopSearchPort } from "./shopSearchPort";

/**
 * (임시) shop-service 목록 API(GET /api/v1/shop/list)에 키워드 조건이 없어서 가짜 데이터만 쓴다.
 * 진짜 API 가 나오면 shopSearchApi.ts 를 만들고 apiMode() === "api" 일 때 그것을 돌려준다
 * (service/live/search/index.ts 와 같은 방식).
 */
export function shopSearchService(): ShopSearchPort {
  return shopSearchMock;
}

/** 같은 검색어·정렬·페이지면 같은 결과라서 잠깐 캐시한다. */
export async function getCachedShopSearch(
  request: SearchRequest
): Promise<SearchPage<ShopSearchItem>> {
  "use cache";
  cacheTag("search-shops");
  cacheLife("minutes");

  const response = await shopSearchService().search(request);
  return response.data ?? emptySearchPage();
}
