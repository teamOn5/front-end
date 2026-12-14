import Link from "next/link";

import type { SearchResult } from "@/service/search";

import { LiveResultCard } from "./LiveResultCard";
import { ProductResultCard } from "./ProductResultCard";
import { SearchSection } from "./SearchSection";
import { ShopResultCard } from "./ShopResultCard";
import { ShortResultCard } from "./ShortResultCard";
import { SEARCH_MAX_PAGES, searchHref, type SearchState } from "./searchUrl";

/**
 * 검색 결과 본문
 * - 전체 탭: 라이브 → 숏폼 → 상품 → 쇼핑몰 을 몇 개씩, 각 묶음의 "더보기"는 그 종류 탭으로
 * - 종류 탭: 그 종류만 (첫 페이지)
 * - 결과가 없는 종류는 묶음째 숨긴다
 * 몇 개를 가져올지는 service/search 의 getSearchResult 가 정한다.
 *
 * 반응형
 * - 라이브: 1열 → sm 2열 → xl 3열
 * - 숏폼: 전체 탭에서는 lg 미만이면 가로로 밀어서 보기, lg 부터 5열 / 숏폼 탭은 2열 → sm 3열 → lg 5열
 * - 상품: 2열 → lg 4열
 * - 쇼핑몰: 1열 → md 2열 → xl 3열
 */
export function SearchResults({ state, result }: { state: SearchState; result: SearchResult }) {
  const all = state.tab === "all";
  const show = (tab: SearchState["tab"]) => all || state.tab === tab;
  const moreHref = (tab: SearchState["tab"]) => (all ? searchHref({ ...state, tab }) : undefined);

  const lives = show("lives") ? result.lives.items : [];
  const shorts = show("shorts") ? result.shorts.items : [];
  const products = show("products") ? result.products.items : [];
  const shops = show("shops") ? result.shops.items : [];

  if (lives.length + shorts.length + products.length + shops.length === 0) {
    return (
      <SearchMessage
        title="검색 결과가 없어요"
        body="다른 검색어로 찾아보거나, 다른 탭을 눌러 보세요."
      />
    );
  }

  const current = state.tab === "all" ? null : result[state.tab];

  return (
    <div className="flex flex-col gap-10 md:gap-14">
      {lives.length > 0 ? (
        <SearchSection
          id="search-lives-title"
          title="라이브"
          description="진행 중 및 예정된 방송"
          moreHref={moreHref("lives")}
        >
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {lives.map((live) => (
              <li key={live.liveId}>
                <LiveResultCard live={live} />
              </li>
            ))}
          </ul>
        </SearchSection>
      ) : null}

      {shorts.length > 0 ? (
        <SearchSection
          id="search-shorts-title"
          title="숏폼"
          description="검색어와 관련된 짧은 영상"
          moreHref={moreHref("shorts")}
        >
          <ul
            className={
              all
                ? "-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0 lg:pb-0"
                : "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5"
            }
          >
            {shorts.map((short) => (
              <li
                key={short.shortformId}
                className={all ? "w-[42%] shrink-0 snap-start sm:w-[30%] lg:w-auto" : undefined}
              >
                <ShortResultCard short={short} />
              </li>
            ))}
          </ul>
        </SearchSection>
      ) : null}

      {products.length > 0 ? (
        <SearchSection
          id="search-products-title"
          title="상품"
          description="검색어와 관련된 상품"
          moreHref={moreHref("products")}
        >
          <ul className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-4 lg:grid-cols-4 lg:gap-x-5 lg:gap-y-9">
            {products.map((product) => (
              <li key={product.productId}>
                <ProductResultCard product={product} />
              </li>
            ))}
          </ul>
        </SearchSection>
      ) : null}

      {shops.length > 0 ? (
        <SearchSection
          id="search-shops-title"
          title="쇼핑몰 & 브랜드"
          description="검색어와 관련된 스토어"
          moreHref={moreHref("shops")}
        >
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {shops.map((shop) => (
              <li key={shop.shopUuid}>
                <ShopResultCard shop={shop} />
              </li>
            ))}
          </ul>
        </SearchSection>
      ) : null}

      {current?.hasNext && state.pages < SEARCH_MAX_PAGES ? (
        <Link
          href={searchHref({ ...state, pages: state.pages + 1 })}
          scroll={false}
          className="mx-auto w-full max-w-md rounded-full bg-primary py-4 text-center text-base font-semibold text-white hover:bg-primary-800"
        >
          더보기 ({current.items.length.toLocaleString("ko-KR")} /{" "}
          {current.totalCount.toLocaleString("ko-KR")})
        </Link>
      ) : null}
    </div>
  );
}

/** 검색어가 없거나 결과가 없을 때 */
export function SearchMessage({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-line-soft bg-white px-5 py-16 text-center">
      <p className="text-base font-bold text-neutral">{title}</p>
      <p className="mt-1.5 text-sm text-neutral-500">{body}</p>
    </div>
  );
}
