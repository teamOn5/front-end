import type { ReactNode } from "react";

/** 사이드바 묶음 (MENU, CATEGORIES). 작은 대문자 제목 + 항목들 */
export function NavSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title}>
      <h2 className="mb-2 px-3 text-[11px] font-semibold tracking-[0.12em] text-neutral-400">
        {title}
      </h2>
      <ul className="flex flex-col gap-1">{children}</ul>
    </section>
  );
}
