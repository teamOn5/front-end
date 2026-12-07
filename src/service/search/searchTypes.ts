/**
 * 통합 검색에서 함께 쓰는 값
 *
 * 백엔드에 통합 검색 API 는 없다 (2026-12-07 기준). 그래서 종류마다 그 서비스의 검색을 따로 부른다.
 * - 라이브   → service/live/search      (live-service  GET /api/v1/lives?keyword= … 있음)
 * - 숏폼     → service/shortform/search (shortform-service, API 없음 → 가짜 데이터)
 * - 상품     → service/product/search   (product-service,   API 없음 → 가짜 데이터)
 * - 쇼핑몰   → service/shop/search      (shop-service, 목록 API 에 키워드 조건 없음 → 가짜 데이터)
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
