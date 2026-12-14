import Link from "next/link";
import type { ReactNode } from "react";

import { Icon } from "@/components/shared/ui/Icon";

type SectionHeadingProps = {
  /** 제목 위 작은 영문 표시 앞 아이콘 */
  icon: ReactNode;
  eyebrow: string;
  title: string;
  titleId: string;
  moreHref: string;
  moreLabel: string;
};

/**
 * 홈 섹션 제목
 * ● REALTIME STREAMS
 * 인기 실시간 라이브                         전체 라이브 보기 ›
 */
export function SectionHeading({
  icon,
  eyebrow,
  title,
  titleId,
  moreHref,
  moreLabel,
}: SectionHeadingProps) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4 md:mb-5">
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 font-display text-[10px] font-bold tracking-[0.12em] text-secondary sm:text-[11px]">
          {icon}
          {eyebrow}
        </p>
        <h2
          id={titleId}
          className="mt-1 text-[22px] font-semibold tracking-[-0.02em] text-neutral sm:text-2xl md:text-[28px]"
        >
          {title}
        </h2>
      </div>
      <Link
        href={moreHref}
        className="inline-flex shrink-0 items-center gap-1 rounded-full border border-secondary bg-white px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
      >
        {moreLabel}
        <Icon name="chevronRight" size={14} />
      </Link>
    </div>
  );
}
