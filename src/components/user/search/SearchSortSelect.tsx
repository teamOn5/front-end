"use client";

import { useRouter } from "next/navigation";

import { Icon } from "@/components/shared/ui/Icon";
import type { SearchSort } from "@/service/search/searchTypes";

import { SEARCH_SORTS, searchHref, type SearchState } from "./searchUrl";

/** 정렬 고르기 (인기순 / 최신순). 고르면 주소의 sort 만 바뀐다. */
export function SearchSortSelect({ state }: { state: SearchState }) {
  const router = useRouter();

  return (
    <div className="relative">
      <label htmlFor="search-sort" className="sr-only">
        정렬
      </label>
      <select
        id="search-sort"
        value={state.sort}
        onChange={(event) =>
          router.push(searchHref({ ...state, sort: event.target.value as SearchSort }), {
            scroll: false,
          })
        }
        className="h-10 w-32 cursor-pointer appearance-none rounded-xl border border-line bg-white pr-9 pl-3.5 text-[13px] font-semibold text-neutral outline-none transition-colors hover:border-secondary-500 focus-visible:border-secondary sm:w-36"
      >
        {SEARCH_SORTS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <Icon
        name="chevronDown"
        size={16}
        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-neutral-500"
      />
    </div>
  );
}
