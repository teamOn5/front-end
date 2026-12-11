import { emptySearchPage, type SearchPage, type SearchRequest } from "@/service/search/searchTypes";

import { apiMode } from "@/lib/apiMode";

import { shopSearchApi } from "./shopSearchApi";
import { shopSearchMock } from "./shopSearchMock";
import type { ShopSearchItem, ShopSearchPort } from "./shopSearchPort";

/**
 * (임시) shop-service 목록 API(GET /api/v1/shop/list)에 키워드 조건이 없어서 가짜 데이터만 쓴다.
 * 진짜 API 가 나오면 shopSearchApi.ts 를 만들고 apiMode() === "api" 일 때 그것을 돌려준다
 * (service/live/search/index.ts 와 같은 방식).
 */
export function shopSearchService(): ShopSearchPort {
  return apiMode() === "api" ? shopSearchApi : shopSearchMock;
}

/** 로그인 세션을 읽어서 캐시하지 않는다 */
export async function getShopSearch(request: SearchRequest): Promise<SearchPage<ShopSearchItem>> {
  const response = await shopSearchService().search(request);
  return response.data ?? emptySearchPage();
}
