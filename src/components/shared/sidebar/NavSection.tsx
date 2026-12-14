import type { ReactNode } from "react";

type NavSectionProps = {
  title: string;
  /** 제목 오른쪽 배지 (OWNER ONLY 등) */
  badge?: ReactNode;
  children: ReactNode;
};

/** 사이드바 묶음 (MENU, CATEGORIES, 운영 관리 …). 작은 제목 + 항목들 */
export function NavSection({ title, badge, children }: NavSectionProps) {
  return (
    <section aria-label={title}>
      <div className="mb-2 flex items-center justify-between gap-2 px-3">
        <h2 className="text-[11px] font-semibold tracking-[0.12em] text-neutral-400">{title}</h2>
        {badge}
      </div>
      <ul className="flex flex-col gap-1">{children}</ul>
    </section>
  );
}
