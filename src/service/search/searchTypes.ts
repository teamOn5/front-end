/**
 * 통합 검색에서 함께 쓰는 값
 *
 * search-service(GET /api/v1/search)는 라이브와 쇼핑몰만 찾는다. 상품 · 숏폼은 종류별로 따로 부른다.
 * - 라이브   → service/live/search      (search-service, 안 되면 live-service)
 * - 쇼핑몰   → service/shop/search      (search-service, 안 되면 shop-service)
 * - 상품     → service/product/search   (product-service GET /api/v1/products?keyword=)
 * - 숏폼     → service/shortform/search (검색 API 없음 → 진짜 모드는 결과 없음)
 * 검색 화면은 service/search/index.ts 의 getSearchResult 하나만 부른다.
 */

/** 검색 탭. 주소의 ?tab= 값 */
export type SearchTab = "all" | "lives" | "shorts" | "products" | "shops";

/** 정렬. 주소의 ?sort= 값 (인기순 / 최신순) */
export type SearchSort = "popular" | "latest";

/** 검색어 최대 길이. live-service 의 keyword 제한(20자)에 맞춘다. */
export const SEARCH_KEYWORD_MAX = 20;

/** 종류별 검색 요청. page 는 0 부터 (백엔드 PageResult 와 같다) */
export type SearchRequest = {
  keyword: string;
  sort: SearchSort;
  page: number;
  size: number;
};

/** 종류별 검색 결과 한 페이지 */
export type SearchPage<T> = {
  items: T[];
  /** 이 종류의 전체 결과 수 (탭 옆 숫자) */
  totalCount: number;
  hasNext: boolean;
};

export function emptySearchPage<T>(): SearchPage<T> {
  return { items: [], totalCount: 0, hasNext: false };
}
