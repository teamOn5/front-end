import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

import { DashboardIcon, type DashboardIconName } from "./DashboardIcon";

type DashboardCardProps = {
  /** 제목 앞 아이콘. 없으면 작은 네모 */
  icon?: DashboardIconName;
  title: string;
  titleId: string;
  description?: string;
  /** 제목 옆 작은 배지 */
  badge?: ReactNode;
  /** 오른쪽 위 (버튼·링크) */
  action?: ReactNode;
  className?: string;
  children: ReactNode;
};

/** 대시보드 카드 공통 틀: [아이콘 제목 배지 ........ 버튼] / 설명 / 내용 */
export function DashboardCard({
  icon,
  title,
  titleId,
  description,
  badge,
  action,
  className,
  children,
}: DashboardCardProps) {
  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "flex min-w-0 flex-col rounded-2xl border border-line-soft bg-white p-4 shadow-[0_6px_24px_-18px_rgba(19,56,38,0.35)] sm:p-5",
        className
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id={titleId}
              className="flex items-center gap-2 text-base font-bold tracking-[-0.02em] text-neutral sm:text-[17px]"
            >
              {icon ? (
                <DashboardIcon name={icon} size={19} className="shrink-0 text-primary" />
              ) : (
                <span className="size-2.5 shrink-0 rounded-[3px] bg-primary" aria-hidden="true" />
              )}
              {title}
            </h2>
            {badge}
          </div>
          {description ? <p className="mt-1 text-xs text-neutral-500">{description}</p> : null}
        </div>
        {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
      </div>
      <div className="mt-4 flex flex-1 flex-col">{children}</div>
    </section>
  );
}

/** 카드 제목 옆 작은 알약 배지 */
export function CardBadge({
  children,
  tone = "mint",
}: {
  children: ReactNode;
  tone?: "mint" | "gray" | "danger";
}) {
  return (
    <span
      className={cn(
        "rounded-full px-2 py-0.5 text-[10px] font-bold whitespace-nowrap",
        tone === "mint" && "bg-tertiary text-primary",
        tone === "gray" && "bg-surface text-neutral-500",
        tone === "danger" && "bg-danger text-white"
      )}
    >
      {children}
    </span>
  );
}

/** 데이터를 못 불러온 카드 안에 보여준다 */
export function CardUnavailable() {
  return (
    <p className="flex flex-1 items-center justify-center rounded-xl bg-surface px-4 py-10 text-center text-xs text-neutral-500">
      데이터를 불러오지 못했어요. 잠시 후 새로고침 해 주세요.
    </p>
  );
}
