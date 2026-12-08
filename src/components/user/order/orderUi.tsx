import Link from "next/link";
import type { ReactNode } from "react";

import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { MypageImage } from "@/components/user/mypage/common/MypageImage";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/money";

/** 주문 화면 흰 카드 */
export function OrderCard({
  children,
  className,
  as: Tag = "section",
}: {
  children: ReactNode;
  className?: string;
  as?: "section" | "div" | "article" | "aside";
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

/** 카드 제목 줄: [아이콘] 제목 [배지] ........ 오른쪽 */
export function OrderCardTitle({
  icon,
  title,
  badge,
  right,
  className,
}: {
  icon?: ReactNode;
  title: ReactNode;
  badge?: ReactNode;
  right?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-3", className)}>
      <h2 className="flex items-center gap-2.5 text-lg font-normal text-neutral">
        {icon && (
          <span className="flex size-8 items-center justify-center rounded-lg bg-surface text-primary">
            {icon}
          </span>
        )}
        {title}
        {badge}
      </h2>
      {right}
    </div>
  );
}

/** 작은 알약 배지 */
export function Pill({
  children,
  tone = "muted",
  className,
}: {
  children: ReactNode;
  tone?: "muted" | "mint" | "dark" | "danger" | "white" | "amber";
  className?: string;
}) {
  const tones = {
    muted: "bg-surface text-neutral-700",
    mint: "bg-accent-soft text-secondary",
    dark: "bg-primary text-white",
    danger: "bg-[#fde8e8] text-danger",
    white: "bg-white text-neutral-700",
    amber: "bg-[#fef3c7] text-[#b45309]",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

/** 189,000원 (숫자 굵게) */
export function Price({
  value,
  className,
  unitClassName,
}: {
  value: number;
  className?: string;
  unitClassName?: string;
}) {
  const text = formatPrice(value);
  return (
    <span className={cn("font-semibold whitespace-nowrap text-neutral", className)}>
      {text.slice(0, -1)}
      <span className={cn("font-normal", unitClassName)}>원</span>
    </span>
  );
}

/** 상품 사진 (없으면 빈 칸) */
export function ProductThumb({
  src,
  alt,
  size = 96,
  className,
  children,
}: {
  src: string | null;
  alt: string;
  size?: number;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <span
      className={cn("relative block shrink-0 overflow-hidden rounded-xl bg-surface", className)}
      style={{ width: size, height: size }}
    >
      {src ? (
        <MypageImage src={src} alt={alt} fill sizes={`${size}px`} className="object-cover" />
      ) : null}
      {children}
    </span>
  );
}

/** 금액 한 줄: 라벨 ........ 값 */
export function AmountRow({
  label,
  value,
  tone = "default",
  className,
}: {
  label: ReactNode;
  value: ReactNode;
  tone?: "default" | "danger" | "muted";
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-3 text-sm", className)}>
      <span className={cn(tone === "danger" ? "text-danger" : "text-neutral-700")}>{label}</span>
      <span
        className={cn(
          "text-right font-mono",
          tone === "danger" ? "text-danger" : tone === "muted" ? "text-neutral-500" : "text-neutral"
        )}
      >
        {value}
      </span>
    </div>
  );
}

/** -20,000원 / +3,000원 */
export function signed(value: number, sign: "+" | "-") {
  return `${sign}${formatPrice(Math.abs(value))}`;
}

type Step = { key: string; label: string };

const STEPS: Step[] = [
  { key: "cart", label: "장바구니" },
  { key: "checkout", label: "주문/결제" },
  { key: "done", label: "주문완료" },
];

/** 01 장바구니 — 02 주문/결제 — 03 주문완료 (오른쪽 위 알약) */
export function CheckoutStepsPill({
  current,
  doneLabel = "주문완료",
  separator = "line",
}: {
  current: "cart" | "checkout" | "done";
  doneLabel?: string;
  separator?: "line" | "slash";
}) {
  const index = STEPS.findIndex((step) => step.key === current);
  return (
    <ol className="flex items-center gap-2 rounded-full bg-surface px-3 py-2 text-[13px]">
      {STEPS.map((step, position) => {
        const active = position === index;
        const label = step.key === "done" ? doneLabel : step.label;
        return (
          <li key={step.key} className="flex items-center gap-2">
            {position > 0 &&
              (separator === "line" ? (
                <span className="h-px w-6 bg-line" aria-hidden="true" />
              ) : (
                <span className="text-neutral-300" aria-hidden="true">
                  /
                </span>
              ))}
            <span
              aria-current={active ? "step" : undefined}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full",
                active
                  ? separator === "slash"
                    ? "bg-primary px-3 py-1 text-white"
                    : "text-neutral"
                  : "text-neutral-500"
              )}
            >
              <span
                className={cn(
                  "flex h-6 min-w-6 items-center justify-center rounded-full font-mono text-[11px]",
                  active && separator === "line" ? "bg-primary text-white" : ""
                )}
              >
                {String(position + 1).padStart(2, "0")}
              </span>
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** 주문 결과 화면 위 줄: [아이콘] 제목 ......... 01 장바구니 > 02 주문서 작성 > 03 결과 */
export function CheckoutResultBar({
  icon,
  title,
  result,
  tone,
}: {
  icon: ReactNode;
  title: string;
  result: string;
  tone: "success" | "danger";
}) {
  return (
    <OrderCard className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 sm:px-8">
      <h1 className="flex items-center gap-3 text-xl font-normal text-neutral">
        {icon}
        {title}
      </h1>
      <ol className="flex flex-wrap items-center gap-2 text-xs">
        {["01 장바구니", "02 주문서 작성"].map((label) => (
          <li key={label} className="flex items-center gap-2">
            <span
              className={cn(
                "rounded-full px-3 py-1.5 font-mono",
                tone === "success" ? "text-neutral-500 line-through" : "bg-surface text-neutral-700"
              )}
            >
              {label}
            </span>
            <DashboardIcon name="chevronRight" size={13} className="text-neutral-400" />
          </li>
        ))}
        <li
          aria-current="step"
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono font-semibold",
            tone === "success" ? "bg-primary text-white" : "bg-[#fde8e8] text-danger"
          )}
        >
          {tone === "danger" && <DashboardIcon name="alert" size={13} />}
          {result}
        </li>
      </ol>
    </OrderCard>
  );
}

/** 오른쪽 아래 라이브 복귀 카드 (라이브에서 담은 상품이 있을 때) */
export function LiveReturnCard({
  liveId,
  title,
  sub,
}: {
  liveId: string;
  title: string;
  sub: string;
}) {
  return (
    <aside className="fixed right-4 bottom-4 z-30 hidden w-72 overflow-hidden rounded-2xl bg-primary text-white shadow-2xl sm:block">
      <div className="relative flex h-28 items-end bg-gradient-to-br from-secondary/70 to-primary p-3">
        <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-bold">
          <span className="size-1.5 animate-pulse rounded-full bg-accent" />
          ON AIR
        </span>
        <span className="rounded bg-accent px-1.5 py-0.5 text-[10px] font-bold text-primary">
          LIVE
        </span>
      </div>
      <div className="p-4">
        <p className="truncate text-sm font-semibold">{title}</p>
        <p className="mt-0.5 truncate text-[11px] text-white/60">{sub}</p>
        <Link
          href={`/lives/${encodeURIComponent(liveId)}`}
          className="mt-3 flex items-center justify-center gap-1.5 rounded-lg bg-accent py-2.5 text-xs font-semibold text-primary hover:brightness-95"
        >
          <DashboardIcon name="play" size={14} />
          라이브 방송으로 복귀
        </Link>
      </div>
    </aside>
  );
}
