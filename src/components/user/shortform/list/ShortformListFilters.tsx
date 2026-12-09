import Link from "next/link";

import { cn } from "@/lib/cn";
import type { ShortformCategory } from "@/service/shortform/viewer/shortformViewerPort";

import { categoryTrail, shortformListHref, type ShortformListState } from "../shortformUrl";

const SORTS = [
  { value: "LATEST", label: "최신순" },
  { value: "VIEWS", label: "조회수순" },
] as const;

/**
 * 카테고리(대 → 중 → 소) + 정렬. 모두 링크(주소)라서 새로고침·뒤로 가기에도 그대로다.
 * 상위 단계의 "전체"는 그 단계 코드로 돌아간다.
 */
export function ShortformListFilters({
  categories,
  state,
}: {
  categories: ShortformCategory[];
  state: ShortformListState;
}) {
  const trail = categoryTrail(categories, state.category);
  const [top, mid, leaf] = trail;
  const href = (category: string | null) => shortformListHref(state, { category });

  return (
    <div className="flex flex-col gap-4">
      <nav aria-label="대분류" className="flex flex-wrap gap-2">
        <Link href={href(null)} className={topChip(!top)} aria-current={!top ? "true" : undefined}>
          전체
        </Link>
        {categories.map((category) => (
          <Link
            key={category.code}
            href={href(category.code)}
            className={topChip(top?.code === category.code)}
            aria-current={top?.code === category.code ? "true" : undefined}
          >
            {category.label}
          </Link>
        ))}
      </nav>

      <div className="flex flex-wrap items-start justify-between gap-3">
        {top?.children ? (
          <nav aria-label="중분류" className="flex flex-wrap gap-2">
            <Link href={href(top.code)} className={midChip(!mid)}>
              전체
            </Link>
            {top.children.map((category) => (
              <Link
                key={category.code}
                href={href(category.code)}
                className={midChip(mid?.code === category.code)}
                aria-current={mid?.code === category.code ? "true" : undefined}
              >
                {category.label}
              </Link>
            ))}
          </nav>
        ) : (
          <span />
        )}
        <div role="group" aria-label="정렬" className="flex gap-1.5">
          {SORTS.map((sort) => (
            <Link
              key={sort.value}
              href={shortformListHref(state, { sort: sort.value })}
              aria-current={state.sort === sort.value ? "true" : undefined}
              className={cn(
                "rounded-md px-3.5 py-1.5 text-[13px] transition-colors",
                state.sort === sort.value
                  ? "bg-primary text-white"
                  : "bg-surface text-neutral-700 hover:bg-tertiary"
              )}
            >
              {sort.label}
            </Link>
          ))}
        </div>
      </div>

      {mid?.children ? (
        <nav aria-label="소분류" className="-mt-1 flex flex-wrap gap-x-4 gap-y-1 px-1 text-xs">
          <Link href={href(mid.code)} className={leafLink(!leaf)}>
            전체
          </Link>
          {mid.children.map((category) => (
            <Link
              key={category.code}
              href={href(category.code)}
              className={leafLink(leaf?.code === category.code)}
              aria-current={leaf?.code === category.code ? "true" : undefined}
            >
              {category.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </div>
  );
}

const topChip = (active: boolean) =>
  cn(
    "rounded-full px-4 py-2 text-sm whitespace-nowrap transition-colors",
    active ? "bg-primary text-white" : "bg-surface text-neutral-700 hover:bg-tertiary"
  );

const midChip = (active: boolean) =>
  cn(
    "rounded-full border px-3.5 py-1 text-xs whitespace-nowrap transition-colors",
    active
      ? "border-primary bg-accent-soft font-medium text-primary"
      : "border-line bg-white text-neutral-700 hover:border-secondary"
  );

const leafLink = (active: boolean) =>
  cn(
    "py-0.5 transition-colors",
    active
      ? "font-medium text-primary underline underline-offset-4"
      : "text-neutral-500 hover:text-primary"
  );
