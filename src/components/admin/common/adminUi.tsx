import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

import { AdminIcon, type AdminIconName } from "./AdminIcon";

/*
 * 관리자 화면 공통 모양. 판매자 스튜디오(studioUi)와 같은 카드·버튼·입력칸 모양을 쓴다.
 * 영역끼리 서로 가져오지 않는 규칙 때문에 클래스 값을 같게 두고 파일은 따로 둔다.
 */

/** 흰 카드 */
export const adminCardClass =
  "rounded-2xl border border-line-soft bg-white shadow-[0_6px_24px_-18px_rgba(19,56,38,0.35)]";

/** 입력칸 */
export const adminInputClass =
  "h-10 w-full min-w-0 rounded-lg border border-line-soft bg-white px-3.5 text-sm text-neutral placeholder:text-neutral-400 transition-colors outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 disabled:cursor-not-allowed disabled:bg-page disabled:text-neutral-400";

/** 진한 초록 버튼 */
export const adminPrimaryButtonClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-800 disabled:cursor-not-allowed disabled:opacity-60";

/** 흰 테두리 버튼 */
export const adminOutlineButtonClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-line bg-white px-3.5 text-sm font-medium text-neutral transition-colors hover:border-secondary hover:text-secondary disabled:cursor-not-allowed disabled:opacity-60";

/** 빨간 테두리 버튼 (반려·정지·강제 종료) */
export const adminDangerButtonClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-danger/40 bg-white px-3.5 text-sm font-semibold text-danger transition-colors hover:bg-danger/5 disabled:cursor-not-allowed disabled:opacity-60";

/** 작은 아이콘 버튼 (새로고침, 뷰어 도구) */
export const adminIconButtonClass =
  "inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-line-soft bg-white text-neutral-700 transition-colors hover:border-secondary hover:text-secondary disabled:cursor-not-allowed disabled:opacity-40";

/** 조치 버튼을 눌렀을 때 안내 (실제 저장된 것처럼 보이지 않게) */
export const ADMIN_MOCK_NOTICE =
  "관리자 API 연동 전이라 화면에서만 바뀌었어요. 실제로 저장되지 않으며 새로고침하면 원래대로 돌아가요.";

const chipTones = {
  /** 연녹색 (정상, 완료) */
  green: "bg-tertiary text-secondary ring-secondary/20",
  /** 진녹색 */
  primary: "bg-primary text-white ring-primary",
  /** 빨강 (대기, 위험) */
  danger: "bg-danger/8 text-danger ring-danger/25",
  /** 주황 (조치 필요) */
  warning: "bg-amber-50 text-amber-700 ring-amber-300",
  /** 노랑 (우선 심사) */
  yellow: "bg-yellow-50 text-yellow-800 ring-yellow-300",
  /** 회색 */
  muted: "bg-page text-neutral-700 ring-line",
  /** 검정 (신청 상태) */
  dark: "bg-neutral text-white ring-neutral",
} as const;

export type AdminChipTone = keyof typeof chipTones;

type AdminChipProps = {
  tone: AdminChipTone;
  icon?: AdminIconName;
  /** 앞에 작은 점 */
  dot?: boolean;
  /** mono 글씨 (신청번호 등) */
  mono?: boolean;
  className?: string;
  children: ReactNode;
};

/** 알약 모양 칩 */
export function AdminChip({ tone, icon, dot, mono, className, children }: AdminChipProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-[11px] leading-5 font-semibold whitespace-nowrap ring-1 ring-inset",
        mono && "font-mono tracking-tight",
        chipTones[tone],
        className
      )}
    >
      {dot && <span className="size-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />}
      {icon && <AdminIcon name={icon} size={13} />}
      {children}
    </span>
  );
}

export type AdminNotice = { tone: "success" | "error" | "info"; text: string } | null;

/** 화면 위 안내 한 줄 */
export function AdminNoticeBar({ notice }: { notice: AdminNotice }) {
  if (!notice) return null;
  return (
    <p
      role={notice.tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2 rounded-xl px-4 py-3 text-xs leading-5 font-semibold",
        notice.tone === "error" && "bg-danger/10 text-danger",
        notice.tone === "success" && "bg-tertiary text-secondary",
        notice.tone === "info" && "bg-surface text-neutral-700"
      )}
    >
      <AdminIcon name="info" size={16} className="mt-0.5 shrink-0" />
      {notice.text}
    </p>
  );
}

type AdminPageTitleProps = {
  title: string;
  description: string;
  actions?: ReactNode;
};

/** 큰 제목 / 설명 ........ 오른쪽 버튼 (디자인: "관리자 페이지") */
export function AdminPageTitle({ title, description, actions }: AdminPageTitleProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold text-neutral sm:text-[28px]">{title}</h1>
        <p className="mt-1 text-[13px] text-neutral-500">{description}</p>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

/** 위치 표시 (총괄관리자 콘솔 › 입점 심사 관리 › 심사 상세 조회) */
export function AdminBreadcrumb({ crumbs, trailing }: { crumbs: string[]; trailing?: ReactNode }) {
  return (
    <nav
      aria-label="현재 위치"
      className="flex flex-col gap-2 text-xs text-neutral-500 sm:flex-row sm:items-center sm:justify-between"
    >
      <ol className="flex flex-wrap items-center gap-1.5">
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1;
          return (
            <li key={crumb} className="flex items-center gap-1.5">
              {index > 0 ? (
                <AdminIcon name="chevronRight" size={12} className="text-neutral-400" />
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
      {trailing}
    </nav>
  );
}

type PaginationProps = {
  /** 0 부터 */
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
};

/** < 1 2 > */
export function AdminPagination({ page, totalPages, onChange }: PaginationProps) {
  if (totalPages <= 1) return null;
  const buttonClass =
    "grid size-8 place-items-center rounded-md border text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <nav aria-label="쪽 이동" className="flex items-center gap-1">
      <button
        type="button"
        className={cn(buttonClass, "border-line bg-white text-neutral-500 hover:border-secondary")}
        onClick={() => onChange(page - 1)}
        disabled={page === 0}
        aria-label="이전 쪽"
      >
        <AdminIcon name="chevronLeft" size={14} />
      </button>
      {Array.from({ length: totalPages }, (_, item) => (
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
          aria-current={item === page ? "page" : undefined}
          aria-label={`${item + 1}쪽`}
        >
          {item + 1}
        </button>
      ))}
      <button
        type="button"
        className={cn(buttonClass, "border-line bg-white text-neutral-500 hover:border-secondary")}
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages - 1}
        aria-label="다음 쪽"
      >
        <AdminIcon name="chevronRight" size={14} />
      </button>
    </nav>
  );
}

/** 불러오지 못했을 때 */
export function AdminLoadError({
  title,
  message,
  status,
}: {
  title: string;
  message: string;
  /** 501 이면 오류가 아니라 미지원 */
  status?: number;
}) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-white/60 px-4 text-center">
      <p className="text-sm font-semibold text-neutral">
        {status === 501 ? "아직 지원하지 않는 기능이에요" : title}
      </p>
      <p className="text-xs text-neutral-500">{message}</p>
    </div>
  );
}

/** 불러오는 동안 회색 틀 */
export function AdminSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="불러오는 중">
      <div className="h-16 animate-pulse rounded-2xl bg-white/70" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((key) => (
          <div key={key} className="h-36 animate-pulse rounded-2xl bg-white/70" />
        ))}
      </div>
      <div className="h-96 animate-pulse rounded-2xl bg-white/70" />
    </div>
  );
}

/** 본문 바깥 여백 (모든 관리자 화면 공통) */
export function AdminPage({ children }: { children: ReactNode }) {
  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {children}
    </section>
  );
}
