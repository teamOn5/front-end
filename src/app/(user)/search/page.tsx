import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { SearchMessage, SearchResults } from "@/components/user/search/SearchResults";
import { SearchSummary } from "@/components/user/search/SearchSummary";
import { parseSearchParams } from "@/components/user/search/searchUrl";
import { getSearchResult } from "@/service/search";

export const metadata: Metadata = {
  title: "검색 | LIVE PICK",
};

/**
 * 통합 검색 결과 (/search?q=검색어&tab=lives|shorts|products|shops&sort=latest)
 *   tab 이 없으면 전체, sort 가 없으면 인기순
 * - 헤더 검색창에서 검색하면 여기로 온다.
 * - 주소 값(searchParams)은 요청마다 달라서 <Suspense> 안에서 읽는다 (cacheComponents 규칙).
 * - 통합 검색 API 가 없어서 라이브·숏폼·상품·쇼핑몰 서비스의 검색을 각각 불러 합친다 (service/search).
 *   지금은 라이브만 진짜 API 연결이 준비돼 있고(API_MODE=api), 나머지는 가짜 데이터.
 */
export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <div className="mx-auto w-full max-w-[1760px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8 3xl:py-12">
      <Suspense fallback={<SearchSkeleton />}>
        <SearchContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SearchContent({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  const state = parseSearchParams(await searchParams);

  if (!state.keyword) {
    return (
      <SearchMessage
        title="검색어를 입력해 주세요"
        body="라이브, 숏폼, 상품, 쇼핑몰을 한 번에 찾아볼 수 있어요."
      />
    );
  }

  const result = await getSearchResult(state.keyword, state.sort, state.tab);
  // 라이브 카드의 D-day 가 "지금 시각"을 쓰므로 요청 때 그린다
  await connection();

  return (
    <div className="flex flex-col gap-8 md:gap-10">
      <SearchSummary state={state} counts={result.counts} />
      <SearchResults state={state} result={result} />
    </div>
  );
}

/** 불러오는 동안 보이는 빈 틀 */
function SearchSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-8" aria-hidden="true">
      <div className="h-24 rounded-2xl bg-surface" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="aspect-[4/3] rounded-2xl bg-surface" />
        <div className="aspect-[4/3] rounded-2xl bg-surface" />
        <div className="hidden aspect-[4/3] rounded-2xl bg-surface xl:block" />
      </div>
    </div>
  );
}
