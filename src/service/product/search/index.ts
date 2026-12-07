import { cacheLife, cacheTag } from "next/cache";

import { emptySearchPage, type SearchPage, type SearchRequest } from "@/service/search/searchTypes";

import { productSearchMock } from "./productSearchMock";
import type { ProductSearchItem, ProductSearchPort } from "./productSearchPort";

/**
 * (임시) product-service 에 검색 API 가 없어서 가짜 데이터만 쓴다.
 * 진짜 API 가 나오면 productSearchApi.ts 를 만들고 apiMode() === "api" 일 때 그것을 돌려준다
 * (service/live/search/index.ts 와 같은 방식).
 */
export function productSearchService(): ProductSearchPort {
  return productSearchMock;
}

/** 같은 검색어·정렬·페이지면 같은 결과라서 잠깐 캐시한다. */
export async function getCachedProductSearch(
  request: SearchRequest
): Promise<SearchPage<ProductSearchItem>> {
  "use cache";
  cacheTag("search-products");
  cacheLife("minutes");

  const response = await productSearchService().search(request);
  return response.data ?? emptySearchPage();
}
