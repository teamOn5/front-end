import { SEARCH_KEYWORD_MAX, type SearchSort, type SearchTab } from "@/service/search/searchTypes";

/** 탭 순서와 이름 (디자인 순서 그대로) */
export const SEARCH_TABS: { value: SearchTab; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "shorts", label: "숏폼" },
  { value: "lives", label: "라이브" },
  { value: "products", label: "상품" },
  { value: "shops", label: "쇼핑몰" },
];

/** 정렬 이름 (인기순 / 최신순). 상세 필터는 넣지 않기로 했다 */
export const SEARCH_SORTS: { value: SearchSort; label: string }[] = [
  { value: "popular", label: "인기순" },
  { value: "latest", label: "최신순" },
];

export type SearchState = {
  keyword: string;
  tab: SearchTab;
  sort: SearchSort;
  /** 종류 탭에서 "더보기"로 불러온 쪽 수 */
  pages: number;
};

/** 한 화면에 이어 붙이는 최대 쪽 수 (20개씩) */
export const SEARCH_MAX_PAGES = 500;

type RawSearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * 주소(/search?q=&tab=&sort=)를 읽는다. 모르는 값이면 기본값으로.
 * 검색어는 앞뒤 공백을 빼고 20자까지만 쓴다 (live-service keyword 제한).
 */
export function parseSearchParams(raw: RawSearchParams): SearchState {
  const keyword = (first(raw.q) ?? "").trim().slice(0, SEARCH_KEYWORD_MAX);
  const tab = SEARCH_TABS.find((item) => item.value === first(raw.tab))?.value ?? "all";
  const sort = SEARCH_SORTS.find((item) => item.value === first(raw.sort))?.value ?? "popular";
  const pages = Math.min(Math.max(Number(first(raw.pages)) || 1, 1), SEARCH_MAX_PAGES);
  return { keyword, tab, sort, pages: Math.floor(pages) };
}

/** 검색 주소 만들기. 기본값(전체 탭, 인기순)은 주소에 안 붙인다. */
export function searchHref({
  keyword,
  tab,
  sort,
  pages = 1,
}: Omit<SearchState, "pages"> & { pages?: number }) {
  const params = new URLSearchParams({ q: keyword });
  if (tab !== "all") params.set("tab", tab);
  if (sort !== "popular") params.set("sort", sort);
  if (pages > 1) params.set("pages", String(pages));
  return `/search?${params.toString()}`;
}
