import { readsFallback } from "@/lib/apiFallback";
import { emptySearchPage, type SearchPage, type SearchRequest } from "@/service/search/searchTypes";

import { apiMode } from "@/lib/apiMode";

import { shopSearchApi } from "./shopSearchApi";
import { shopSearchMock } from "./shopSearchMock";
import type { ShopSearchItem, ShopSearchPort } from "./shopSearchPort";

/** api 모드는 shop-service 목록 API 의 keyword 검색을 쓴다 */
export function shopSearchService(): ShopSearchPort {
  return apiMode() === "api" ? readsFallback(shopSearchApi, shopSearchMock) : shopSearchMock;
}

/** 로그인 세션을 읽어서 캐시하지 않는다 */
export async function getShopSearch(request: SearchRequest): Promise<SearchPage<ShopSearchItem>> {
  const response = await shopSearchService().search(request);
  return response.data ?? emptySearchPage();
}
