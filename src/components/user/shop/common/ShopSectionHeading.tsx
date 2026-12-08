import Link from "next/link";
import type { ReactNode } from "react";

import { Icon } from "@/components/shared/ui/Icon";

type ShopSectionHeadingProps = {
  eyebrow: string;
  title: string;
  titleId: string;
  /** 제목 위 작은 영문 앞 표시 (점·아이콘) */
  icon?: ReactNode;
  /** 오른쪽: 더보기 링크 */
  more?: { href: string; label: string };
  /** 오른쪽: 직접 넣는 요소 (분류 버튼, 한번에 받기 등) */
  aside?: ReactNode;
};

/**
 * 스토어 섹션 제목
 * BROADCASTING PREVIEW
 * 진행 예정 라이브                               라이브 전체 일정 ›
 */
export function ShopSectionHeading({
  eyebrow,
  title,
  titleId,
  icon,
  more,
  aside,
}: ShopSectionHeadingProps) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-3 md:mb-5">
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 font-display text-[10px] font-bold tracking-[0.12em] text-secondary">
          {icon}
          {eyebrow}
        </p>
        <h2
          id={titleId}
          className="mt-1 text-xl font-semibold tracking-[-0.02em] text-neutral sm:text-[22px]"
        >
          {title}
        </h2>
      </div>
      {aside}
      {more && (
        <Link
          href={more.href}
          className="inline-flex shrink-0 items-center gap-0.5 text-[11px] text-neutral-500 transition-colors hover:text-secondary"
        >
          {more.label}
          <Icon name="chevronRight" size={12} />
        </Link>
      )}
    </div>
  );
}
