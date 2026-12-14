import type { ReactNode } from "react";

import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";

/** 흰 카드 (판매자 화면 공통) */
export const studioCardClass =
  "rounded-2xl border border-line-soft bg-white shadow-[0_6px_24px_-18px_rgba(19,56,38,0.35)]";

/** 입력칸 */
export const studioInputClass =
  "h-11 w-full min-w-0 rounded-lg border border-line-soft bg-white px-3.5 text-sm text-neutral placeholder:text-neutral-400 transition-colors outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 aria-[invalid=true]:border-danger disabled:cursor-not-allowed disabled:bg-page disabled:text-neutral-400";

/** 진한 초록 버튼 */
export const studioPrimaryButtonClass =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-primary-800 disabled:cursor-not-allowed disabled:opacity-60";

/** 흰 테두리 버튼 */
export const studioOutlineButtonClass =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-medium text-neutral transition-colors hover:border-secondary hover:text-secondary disabled:cursor-not-allowed disabled:opacity-60";

export type StudioNotice = { tone: "success" | "error" | "info"; text: string } | null;

/** 화면 위 안내 한 줄 (성공·실패·알림) */
export function StudioNoticeBar({ notice }: { notice: StudioNotice }) {
  if (!notice) return null;
  return (
    <p
      role={notice.tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-xl px-4 py-3 text-xs font-semibold",
        notice.tone === "error" && "bg-danger/10 text-danger",
        notice.tone === "success" && "bg-tertiary text-secondary",
        notice.tone === "info" && "bg-surface text-neutral-700"
      )}
    >
      {notice.text}
    </p>
  );
}

type StudioPageHeadingProps = {
  /** 위치 표시 (마지막이 지금 화면) */
  crumbs: string[];
  title: string;
  description: string;
  /** 오른쪽 버튼들 */
  actions?: ReactNode;
};

/** 위치 › 위치 / 큰 제목 / 설명 ........ 오른쪽 버튼 */
export function StudioPageHeading({ crumbs, title, description, actions }: StudioPageHeadingProps) {
  return (
    <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        <nav aria-label="현재 위치" className="text-[11px] text-neutral-500 sm:text-xs">
          <ol className="flex flex-wrap items-center gap-1.5">
            {crumbs.map((crumb, index) => {
              const last = index === crumbs.length - 1;
              return (
                <li key={crumb} className="flex items-center gap-1.5">
                  {index > 0 ? (
                    <DashboardIcon name="chevronRight" size={12} className="text-neutral-400" />
                  ) : null}
                  <span
                    aria-current={last ? "page" : undefined}
                    className={cn(last && "font-semibold text-neutral")}
                  >
                    {crumb}
                  </span>
                </li>
              );
            })}
          </ol>
        </nav>
        <h1 className="mt-2 text-2xl font-bold text-neutral sm:text-[28px]">{title}</h1>
        <p className="mt-1.5 text-xs leading-relaxed text-neutral-500 sm:text-[13px]">
          {description}
        </p>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

type PaginationProps = {
  /** 0 부터 */
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  disabled?: boolean;
};

/** < 1 2 3 … 15 > (가운데는 지금 쪽 주변만) */
export function StudioPagination({ page, totalPages, onChange, disabled }: PaginationProps) {
  if (totalPages <= 1) return null;
  const pages = pageNumbers(page, totalPages);
  const buttonClass =
    "grid size-8 place-items-center rounded-md border text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <nav aria-label="쪽 이동" className="flex items-center gap-1">
      <button
        type="button"
        className={cn(buttonClass, "border-line bg-white text-neutral-500 hover:border-secondary")}
        onClick={() => onChange(page - 1)}
        disabled={disabled || page === 0}
        aria-label="이전 쪽"
      >
        <DashboardIcon name="chevronLeft" size={14} />
      </button>
      {pages.map((item, index) =>
        item === "gap" ? (
          <span key={`gap-${index}`} className="px-1 text-xs text-neutral-400">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            className={cn(
              buttonClass,
              item === page
                ? "border-primary bg-primary text-white"
                : "border-transparent text-neutral-700 hover:border-line"
            )}
            onClick={() => onChange(item)}
            disabled={disabled}
            aria-current={item === page ? "page" : undefined}
            aria-label={`${item + 1}쪽`}
          >
            {item + 1}
          </button>
        )
      )}
      <button
        type="button"
        className={cn(buttonClass, "border-line bg-white text-neutral-500 hover:border-secondary")}
        onClick={() => onChange(page + 1)}
        disabled={disabled || page >= totalPages - 1}
        aria-label="다음 쪽"
      >
        <DashboardIcon name="chevronRight" size={14} />
      </button>
    </nav>
  );
}

/** 보여 줄 쪽 번호 (0 부터). 많으면 처음·끝·지금 주변만 */
function pageNumbers(page: number, totalPages: number): (number | "gap")[] {
  if (totalPages <= 5) return Array.from({ length: totalPages }, (_, index) => index);
  const start = Math.max(0, Math.min(page - 1, totalPages - 4));
  const middle = [start, start + 1, start + 2].filter((item) => item < totalPages - 1);
  const result: (number | "gap")[] = [];
  if (middle[0] > 0) result.push(0);
  if (middle[0] > 1) result.push("gap");
  result.push(...middle);
  if (middle[middle.length - 1] < totalPages - 2) result.push("gap");
  result.push(totalPages - 1);
  return result;
}
