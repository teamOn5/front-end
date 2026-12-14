import Link from "next/link";
import type { ReactNode } from "react";

import { Icon } from "@/components/shared/ui/Icon";

type SearchSectionProps = {
  id: string;
  title: string;
  description: string;
  /** 전체 탭에서만 "더보기" (그 종류 탭으로 이동). 종류 탭에서는 없다. */
  moreHref?: string;
  children: ReactNode;
};

/** 검색 결과 한 묶음: [제목 설명 ......... 더보기 ›] + 내용 */
export function SearchSection({ id, title, description, moreHref, children }: SearchSectionProps) {
  return (
    <section aria-labelledby={id}>
      <div className="mb-4 flex items-end justify-between gap-4">
        <div className="flex min-w-0 items-baseline gap-2">
          <h2
            id={id}
            className="shrink-0 text-xl font-bold tracking-[-0.02em] text-neutral sm:text-[22px]"
          >
            {title}
          </h2>
          <p className="truncate text-xs text-neutral-500">{description}</p>
        </div>
        {moreHref ? (
          <Link
            href={moreHref}
            scroll={false}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-secondary bg-white px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
          >
            더보기
            <Icon name="chevronRight" size={14} />
            <span className="sr-only">: {title}</span>
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}
