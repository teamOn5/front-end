import { getCachedLiveSearch } from "@/service/live/search";
import type { LiveSearchItem } from "@/service/live/search/liveSearchPort";
import { getCachedProductSearch } from "@/service/product/search";
import type { ProductSearchItem } from "@/service/product/search/productSearchPort";
import { getCachedShopSearch } from "@/service/shop/search";
import type { ShopSearchItem } from "@/service/shop/search/shopSearchPort";
import { getCachedShortformSearch } from "@/service/shortform/search";
import type { ShortformSearchItem } from "@/service/shortform/search/shortformSearchPort";

import type { SearchPage, SearchSort, SearchTab } from "./searchTypes";

/** 전체 탭에서 종류별로 보여줄 개수 (디자인: 라이브 3, 숏폼 5, 상품 8, 쇼핑몰 3) */
const PREVIEW_SIZE = { lives: 3, shorts: 5, products: 8, shops: 3 } as const;

/** 종류 탭에서 한 번에 보여줄 개수 (첫 페이지) */
const TAB_PAGE_SIZE = 20;

export type SearchResult = {
  /** 탭 옆 숫자: 전체 = 네 종류 합 */
  counts: Record<SearchTab, number>;
  lives: SearchPage<LiveSearchItem>;
  shorts: SearchPage<ShortformSearchItem>;
  products: SearchPage<ProductSearchItem>;
  shops: SearchPage<ShopSearchItem>;
};

/**
 * 통합 검색: 네 서비스의 검색을 동시에 부르고 합친다.
 * - 고른 탭은 TAB_PAGE_SIZE 개, 나머지는 미리보기 개수만 가져온다 (탭 옆 숫자는 totalCount 로 채운다).
 * - 각 서비스의 진짜 API 연결은 service/<서비스>/search/ 안에서만 바꾸면 된다.
 */
export async function getSearchResult(
  keyword: string,
  sort: SearchSort,
  tab: SearchTab
): Promise<SearchResult> {
  const sizeOf = (kind: Exclude<SearchTab, "all">) =>
    tab === kind ? TAB_PAGE_SIZE : PREVIEW_SIZE[kind];
  const request = (kind: Exclude<SearchTab, "all">) => ({
    keyword,
    sort,
    page: 0,
    size: sizeOf(kind),
  });

  const [lives, shorts, products, shops] = await Promise.all([
    getCachedLiveSearch(request("lives")),
    getCachedShortformSearch(request("shorts")),
    getCachedProductSearch(request("products")),
    getCachedShopSearch(request("shops")),
  ]);

  return {
    counts: {
      all: lives.totalCount + shorts.totalCount + products.totalCount + shops.totalCount,
      lives: lives.totalCount,
      shorts: shorts.totalCount,
      products: products.totalCount,
      shops: shops.totalCount,
    },
    lives,
    shorts,
    products,
    shops,
  };
}
