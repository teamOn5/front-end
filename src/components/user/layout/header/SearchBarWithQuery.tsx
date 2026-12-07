"use client";

import { usePathname, useSearchParams } from "next/navigation";

import { SearchBar } from "./SearchBar";

/** 검색 결과 화면(/search)이면 검색창에 지금 검색어를 채워 둔다. 다른 화면에서는 빈 검색창. */
export function SearchBarWithQuery() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const keyword = pathname === "/search" ? (searchParams.get("q") ?? "") : "";

  // 검색어가 바뀌면 입력칸을 새로 그려서 값이 맞게 한다
  return <SearchBar key={keyword} defaultValue={keyword} />;
}
