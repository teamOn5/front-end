import { readsFallback } from "@/lib/apiFallback";
import { cacheLife, cacheTag } from "next/cache";

import { emptySearchPage, type SearchPage, type SearchRequest } from "@/service/search/searchTypes";

import { apiMode } from "@/lib/apiMode";

import { productSearchApi } from "./productSearchApi";
import { productSearchMock } from "./productSearchMock";
import type { ProductSearchItem, ProductSearchPort } from "./productSearchPort";

/** API_MODE=api 면 진짜 product-service 검색 */
export function productSearchService(): ProductSearchPort {
  return apiMode() === "api"
    ? readsFallback(productSearchApi, productSearchMock)
    : productSearchMock;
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
