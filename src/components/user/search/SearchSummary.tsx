import Link from "next/link";

import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/count";
import type { SearchResult } from "@/service/search";

import { SearchSortSelect } from "./SearchSortSelect";
import { SEARCH_TABS, searchHref, type SearchState } from "./searchUrl";

/**
 * 검색 결과 윗부분
 * ‘검색어’ 검색 결과 총 N건                         [인기순 ⌄]
 * (전체 N) (숏폼 N) (라이브 N) (상품 N) (쇼핑몰 N)
 *
 * - 정렬은 인기순 / 최신순 두 가지. 상세 필터는 넣지 않기로 했다.
 * - 탭은 좁은 화면에서 가로로 밀어서 본다.
 */
export function SearchSummary({
  state,
  counts,
}: {
  state: SearchState;
  counts: SearchResult["counts"];
}) {
  return (
    <div className="border-b border-line-soft pb-5 md:pb-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="min-w-0 text-[26px] font-extrabold tracking-[-0.03em] break-all text-primary sm:text-[30px] lg:text-[34px]">
            ‘{state.keyword}’
          </span>
          <span className="text-[13px] text-neutral-500 sm:text-sm">
            검색 결과 총{" "}
            <strong className="font-bold text-neutral">{formatCount(counts.all)}</strong>건
          </span>
        </h1>

        <div className="shrink-0">
          <SearchSortSelect state={state} />
        </div>
      </div>

      <nav aria-label="검색 결과 종류" className="-mx-4 mt-5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ul className="flex w-max gap-2">
          {SEARCH_TABS.map((tab) => {
            const active = tab.value === state.tab;
            return (
              <li key={tab.value}>
                <Link
                  href={searchHref({ ...state, tab: tab.value })}
                  scroll={false}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex h-9 items-center gap-1 rounded-full border px-4 text-[13px] font-semibold whitespace-nowrap transition-colors",
                    active
                      ? "border-primary bg-primary text-white"
                      : "border-line-soft bg-white text-neutral-700 hover:border-secondary-500 hover:text-primary"
                  )}
                >
                  {tab.label}
                  <span
                    className={cn("font-normal", active ? "text-white/70" : "text-neutral-400")}
                  >
                    ({formatCount(counts[tab.value])})
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
