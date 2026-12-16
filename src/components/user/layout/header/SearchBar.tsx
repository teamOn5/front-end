import { HistorySearchForm } from "@/components/shared/search/HistorySearchForm";
import { userHeaderLinks } from "@/config/user/navigation";
import { SEARCH_KEYWORD_MAX } from "@/service/search/searchTypes";

/**
 * 헤더 검색창. 제출하면 /search?q=... 로 이동
 * defaultValue: 검색 결과 화면에서 지금 검색어를 채워 둔다 (SearchBarWithQuery)
 * 검색어는 20자까지 (live-service keyword 제한)
 * X 로 검색어 지우기 · 최근 검색어(저장 켠 사람만) 는 HistorySearchForm 이 맡는다
 */
export function SearchBar({ defaultValue = "" }: { defaultValue?: string }) {
  return (
    <HistorySearchForm
      action={userHeaderLinks.search}
      scope="user"
      defaultValue={defaultValue}
      maxLength={SEARCH_KEYWORD_MAX}
      placeholder="실시간 라이브, 크리에이터, 브랜드 검색..."
      ariaLabel="검색어"
      className="w-full md:max-w-[530px]"
      inputClassName="h-10 rounded-full border border-line bg-page pl-11 text-sm text-neutral outline-none md:h-11 placeholder:text-neutral-400 focus:border-secondary focus:bg-white"
    />
  );
}
