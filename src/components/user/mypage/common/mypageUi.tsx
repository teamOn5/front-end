import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

import { MypageIcon } from "./MypageIcon";

/** 마이페이지 본문 바깥 여백 (모든 화면 공통) */
export function MypageMain({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[1040px] px-4 pt-4 pb-16 sm:px-6 lg:px-8">{children}</div>
  );
}

export type Crumb = { label: string; href?: string };

/** 마이페이지 > 배송지 관리 */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="현재 위치" className="text-xs text-neutral-500">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={item.label} className="flex items-center gap-1.5">
              {item.href && !last ? (
                <Link href={item.href} className="hover:text-primary">
                  {item.label}
                </Link>
              ) : (
                <span className={last ? "font-medium text-neutral-700" : undefined}>
                  {item.label}
                </span>
              )}
              {!last && <MypageIcon name="chevronRight" size={12} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * 화면 제목 묶음
 * 마이페이지 > 배송지 관리
 * 배송지 관리 [배지]                          [오른쪽 버튼들]
 * 설명 문구
 */
export function MypagePageHeader({
  crumbs,
  title,
  titleBadge,
  description,
  actions,
  titleClassName,
}: {
  crumbs?: Crumb[];
  title: string;
  /** 제목 글꼴을 이 화면만 바꿀 때. 주면 기본(얇은 마이페이지 제목) 대신 이것만 쓴다 */
  titleClassName?: string;
  titleBadge?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:mb-8 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        {crumbs && <Breadcrumbs items={crumbs} />}
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1
            className={cn(
              "leading-tight",
              titleClassName ?? "text-[32px] font-light tracking-tight text-neutral sm:text-[40px]"
            )}
          >
            {title}
          </h1>
          {titleBadge}
        </div>
        {description && (
          <p className="mt-2 text-sm leading-6 break-keep text-neutral-700">{description}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

/** 흰 카드 */
export function MypageCard({
  children,
  className,
  as: Tag = "section",
}: {
  children: ReactNode;
  className?: string;
  as?: "section" | "div" | "article";
}) {
  return (
    <Tag
      className={cn(
        "rounded-2xl bg-white shadow-[0_6px_24px_-20px_rgba(19,56,38,0.45)]",
        className
      )}
    >
      {children}
    </Tag>
  );
}

/** 알약 모양 필터 버튼 (전체(18) / 방송 중(3) …) */
export function chipClass(active: boolean, size: "md" | "sm" = "md") {
  return cn(
    "inline-flex items-center gap-1.5 rounded-full font-medium whitespace-nowrap transition-colors",
    size === "md" ? "px-4 py-2 text-[13px]" : "px-3 py-1 text-xs",
    active ? "bg-primary text-white" : "bg-surface text-neutral-700 hover:bg-tertiary"
  );
}

/** 기본 버튼 모양 */
export const buttonClass = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-800 disabled:cursor-not-allowed disabled:opacity-50",
  soft: "inline-flex items-center justify-center gap-2 rounded-lg bg-accent-soft px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-tertiary disabled:cursor-not-allowed disabled:opacity-50",
  outline:
    "inline-flex items-center justify-center gap-2 rounded-lg border border-line-soft bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:border-secondary-300 hover:text-primary disabled:cursor-not-allowed disabled:opacity-50",
  ghost:
    "inline-flex items-center justify-center gap-2 rounded-lg bg-surface px-4 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-tertiary disabled:cursor-not-allowed disabled:opacity-50",
  danger:
    "inline-flex items-center justify-center gap-2 rounded-lg bg-[#fde8e8] px-4 py-2.5 text-sm font-semibold text-danger transition-colors hover:bg-[#fbd5d5] disabled:cursor-not-allowed disabled:opacity-50",
} as const;

/** 연한 초록 입력칸 */
export const inputClass =
  "w-full rounded-lg bg-surface px-4 py-3 text-sm text-neutral placeholder:text-neutral-400 outline-none transition focus:bg-white focus:ring-2 focus:ring-secondary-300 disabled:cursor-not-allowed disabled:text-neutral-500";

/**
 * 페이지 번호 (링크). hrefFor(page) 는 0 부터 받는다.
 * « ‹ 1 2 3 › »
 */
export function MypagePagination({
  page,
  totalPages,
  hrefFor,
  withEdges = false,
}: {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
  withEdges?: boolean;
}) {
  if (totalPages <= 1) return null;
  const start = Math.max(0, Math.min(page - 2, totalPages - 5));
  const pages = Array.from({ length: Math.min(5, totalPages) }, (_, index) => start + index);
  const box =
    "inline-flex size-9 items-center justify-center rounded-lg text-sm font-medium transition-colors";
  const idle = `${box} bg-white text-neutral-700 hover:text-primary`;
  const disabled = `${box} bg-white/60 text-neutral-300`;

  const edge = (
    target: number,
    label: string,
    icon: "chevronsLeft" | "chevronLeft" | "chevronRight" | "chevronsRight",
    off: boolean
  ) =>
    off ? (
      <span className={disabled} aria-hidden="true">
        <MypageIcon name={icon} size={16} />
      </span>
    ) : (
      <Link href={hrefFor(target)} className={idle} aria-label={label}>
        <MypageIcon name={icon} size={16} />
      </Link>
    );

  return (
    <nav aria-label="페이지" className="flex items-center gap-1.5">
      {withEdges && edge(0, "첫 페이지", "chevronsLeft", page === 0)}
      {edge(page - 1, "이전 페이지", "chevronLeft", page === 0)}
      {pages.map((value) =>
        value === page ? (
          <span key={value} aria-current="page" className={`${box} bg-primary text-white`}>
            {value + 1}
          </span>
        ) : (
          <Link key={value} href={hrefFor(value)} className={idle}>
            {value + 1}
          </Link>
        )
      )}
      {edge(page + 1, "다음 페이지", "chevronRight", page >= totalPages - 1)}
      {withEdges && edge(totalPages - 1, "마지막 페이지", "chevronsRight", page >= totalPages - 1)}
    </nav>
  );
}

/** 결과가 없을 때 */
export function MypageEmpty({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-40 items-center justify-center rounded-2xl border border-dashed border-line bg-white/60 px-4 py-10 text-center text-sm text-neutral-500">
      {children}
    </div>
  );
}

/** 디자인을 받기 전 마이페이지 화면 자리 (알림 내역, 주문 내역) */
export function MypagePlaceholder({ title }: { title: string }) {
  return (
    <MypageMain>
      <MypagePageHeader
        crumbs={[{ label: "마이페이지", href: "/mypage" }, { label: title }]}
        title={title}
      />
      <MypageEmpty>화면 작업 예정</MypageEmpty>
    </MypageMain>
  );
}

/** 데이터를 읽는 동안 보여 줄 뼈대 */
export function MypageSkeleton() {
  return (
    <MypageMain>
      <div className="h-4 w-32 animate-pulse rounded bg-surface" />
      <div className="mt-3 h-10 w-60 animate-pulse rounded bg-surface" />
      <div className="mt-8 grid gap-4">
        <div className="h-40 animate-pulse rounded-2xl bg-white/70" />
        <div className="h-64 animate-pulse rounded-2xl bg-white/70" />
      </div>
    </MypageMain>
  );
}
