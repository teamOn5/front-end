import Form from "next/form";

import { Icon } from "@/components/shared/atoms/Icon";
import { userHeaderLinks } from "@/config/user/navigation";

/** 헤더 검색창. 제출하면 /search?q=... 로 이동 */
export function SearchBar() {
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
        placeholder="실시간 라이브, 크리에이터, 브랜드 검색..."
        aria-label="검색어"
        className="h-10 w-full rounded-full border border-line bg-page pr-5 pl-11 text-sm text-neutral outline-none md:h-11 placeholder:text-neutral-400 focus:border-secondary focus:bg-white"
      />
    </Form>
  );
}
