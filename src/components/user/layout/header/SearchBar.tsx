import Form from "next/form";

import { Icon } from "@/components/shared/ui/Icon";
import { userHeaderLinks } from "@/config/user/navigation";
import { SEARCH_KEYWORD_MAX } from "@/service/search/searchTypes";

/**
 * 헤더 검색창. 제출하면 /search?q=... 로 이동
 * defaultValue: 검색 결과 화면에서 지금 검색어를 채워 둔다 (SearchBarWithQuery)
 * 검색어는 20자까지 (live-service keyword 제한)
 */
export function SearchBar({ defaultValue = "" }: { defaultValue?: string }) {
  return (
    <Form
      action={userHeaderLinks.search}
      role="search"
      className="relative w-full md:max-w-[530px]"
    >
      <Icon
        name="search"
        size={18}
        className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-neutral-500"
      />
      <input
        type="search"
        name="q"
        defaultValue={defaultValue}
        maxLength={SEARCH_KEYWORD_MAX}
        placeholder="실시간 라이브, 크리에이터, 브랜드 검색..."
        aria-label="검색어"
        className="h-10 w-full rounded-full border border-line bg-page pr-5 pl-11 text-sm text-neutral outline-none md:h-11 placeholder:text-neutral-400 focus:border-secondary focus:bg-white"
      />
    </Form>
  );
}
