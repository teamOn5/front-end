import type { ReactNode } from "react";

import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/count";
import { formatWon } from "@/lib/money";
import type { SellerDashboard } from "@/service/sellerDashboard";

import { DashboardIcon, type DashboardIconName } from "./DashboardIcon";

/**
 * 숫자 카드 4장: 당일 결제 금액 / 실시간 신규 주문 / 스토어 구독자 수 / 모니터링
 * - 오너: 4번째가 "오너 집중 모니터링", 신규 주문 카드 아래에 평균 객단가
 * - 직원: 4번째가 "업무 알림 모니터링"
 * 반응형: 1열 → sm 2열 → xl 4열
 */
export function KpiCards({ dashboard }: { dashboard: SellerDashboard }) {
  const { summary, orders, products, inquiries } = dashboard;
  const isOwner = summary.sellerRole === "OWNER";

  return (
    <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
      <KpiCard
        title="당일 결제 금액"
        icon="cash"
        footer={
          orders ? (
            <FooterRow
              label="정산 예정 금액"
              value={formatWon(orders.todaySales.settlementAmount)}
            />
          ) : null
        }
      >
        {orders ? (
          <>
            <BigNumber value={formatWon(orders.todaySales.amount)} />
            <div className="mt-3 flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
              <p
                className={cn(
                  "inline-flex items-center gap-1 font-mono text-xs font-bold whitespace-nowrap",
                  orders.todaySales.changeRate >= 0 ? "text-secondary" : "text-danger"
                )}
              >
                <DashboardIcon name="trendUp" size={14} />
                {orders.todaySales.changeRate >= 0 ? "+" : ""}
                {orders.todaySales.changeRate}%
                <span className="font-sans font-normal text-neutral-400">전주 대비</span>
              </p>
              <Sparkline values={orders.todaySales.trend} />
            </div>
          </>
        ) : (
          <Missing />
        )}
      </KpiCard>

      <KpiCard
        title="실시간 신규 주문"
        icon="cart"
        footer={
          orders && isOwner ? (
            <FooterRow
              label="평균 주문 객단가"
              value={formatWon(orders.todaySales.averageOrderValue)}
            />
          ) : null
        }
      >
        {orders ? <NewOrders orders={orders.newOrders} /> : <Missing />}
      </KpiCard>

      <KpiCard
        title="스토어 구독자 수"
        icon="tag"
        footer={
          summary.alertOptInRate !== null ? (
            <FooterRow
              label="라이브 알림 수신율"
              value={`${summary.alertOptInRate}%${summary.alertOptInCount !== null ? ` (${formatCount(summary.alertOptInCount)}명)` : ""}`}
              tone="secondary"
            />
          ) : null
        }
      >
        <BigNumber value={formatCount(summary.subscriberCount)} unit="명" />
        {summary.subscriberTodayDelta !== null ? (
          <p className="mt-3 flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1 font-bold text-secondary">
              <DashboardIcon name="userPlus" size={14} />+
              {formatCount(summary.subscriberTodayDelta)}명 증가
            </span>
            <span className="text-neutral-400">금일 신규 유입</span>
          </p>
        ) : null}
      </KpiCard>

      <MonitorCard
        isOwner={isOwner}
        pendingInquiries={inquiries?.pendingCount ?? null}
        lowStockCount={products?.lowStockCount ?? null}
      />
    </div>
  );
}

function KpiCard({
  title,
  icon,
  footer,
  tone = "default",
  children,
}: {
  title: string;
  icon: DashboardIconName;
  footer?: ReactNode;
  tone?: "default" | "danger";
  children: ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className="flex flex-col rounded-2xl border border-line-soft bg-white p-4 shadow-[0_6px_24px_-18px_rgba(19,56,38,0.35)] sm:p-5"
    >
      <div className="flex items-start justify-between gap-2">
        <h2
          className={cn(
            "text-xs font-semibold",
            tone === "danger" ? "text-danger" : "text-neutral-500"
          )}
        >
          {title}
        </h2>
        <span
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-xl",
            tone === "danger" ? "bg-danger/10 text-danger" : "bg-tertiary text-primary"
          )}
        >
          <DashboardIcon name={icon} size={18} />
        </span>
      </div>
      <div className="mt-1 flex-1">{children}</div>
      {footer ? <div className="mt-4 border-t border-line-soft pt-3">{footer}</div> : null}
    </section>
  );
}

function BigNumber({ value, unit }: { value: string; unit?: string }) {
  return (
    <p className="font-mono text-[26px] leading-tight font-bold tracking-[-0.02em] text-neutral sm:text-[28px]">
      {value}
      {unit ? (
        <span className="ml-1 font-sans text-base font-medium text-neutral-500">{unit}</span>
      ) : null}
    </p>
  );
}

function FooterRow({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string;
  tone?: "default" | "secondary" | "danger";
}) {
  return (
    <p className="flex items-center justify-between gap-2 text-[11px] text-neutral-500">
      <span className="whitespace-nowrap">{label}</span>
      <span
        className={cn(
          "text-right font-mono font-bold",
          tone === "default" && "text-neutral-700",
          tone === "secondary" && "text-secondary",
          tone === "danger" && "text-danger"
        )}
      >
        {value}
      </span>
    </p>
  );
}

/** 신규 주문: 큰 숫자 + 결제완료/준비/취소 비율 막대 */
function NewOrders({ orders }: { orders: { paid: number; preparing: number; canceled: number } }) {
  const total = orders.paid + orders.preparing + orders.canceled;
  const percent = (value: number) => (total === 0 ? 0 : (value / total) * 100);

  return (
    <>
      <BigNumber value={formatCount(total)} unit="건" />
      <div
        className="mt-3 flex h-2 overflow-hidden rounded-full bg-surface"
        role="img"
        aria-label={`결제완료 ${orders.paid}건, 준비 ${orders.preparing}건, 취소 ${orders.canceled}건`}
      >
        <span className="bg-secondary-300" style={{ width: `${percent(orders.paid)}%` }} />
        <span className="bg-primary-deep" style={{ width: `${percent(orders.preparing)}%` }} />
        <span className="bg-danger" style={{ width: `${percent(orders.canceled)}%` }} />
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-neutral-500">
        <li className="inline-flex items-center gap-1">
          <span className="size-1.5 rounded-full bg-secondary-300" aria-hidden="true" />
          결제완료 {orders.paid}
        </li>
        <li className="inline-flex items-center gap-1">
          <span className="size-1.5 rounded-full bg-primary-deep" aria-hidden="true" />
          준비 {orders.preparing}
        </li>
        <li className="inline-flex items-center gap-1 text-danger">
          <span className="size-1.5 rounded-full bg-danger" aria-hidden="true" />
          취소 {orders.canceled}
        </li>
      </ul>
    </>
  );
}

/** 4번째 카드: 바로 처리해야 할 일 (미답변 문의 + 재고 부족) */
function MonitorCard({
  isOwner,
  pendingInquiries,
  lowStockCount,
}: {
  isOwner: boolean;
  pendingInquiries: number | null;
  lowStockCount: number | null;
}) {
  const total = (pendingInquiries ?? 0) + (lowStockCount ?? 0);

  return (
    <KpiCard
      title={isOwner ? "오너 집중 모니터링" : "업무 알림 모니터링"}
      icon="bell"
      tone="danger"
      footer={
        isOwner ? (
          <FooterRow
            label="즉시 확인 우선도"
            value={total > 0 ? "높음 (High)" : "보통"}
            tone="danger"
          />
        ) : null
      }
    >
      <p className="text-[26px] leading-tight font-bold text-danger sm:text-[28px]">
        <span className="font-mono">{total}</span>
        <span className="ml-1 text-base font-semibold">건 필요</span>
      </p>
      <ul className="mt-3 space-y-1.5">
        {pendingInquiries !== null ? (
          <MonitorRow label="고객 미답변 1:1 문의" value={`${pendingInquiries}건`} />
        ) : null}
        {lowStockCount !== null ? (
          <MonitorRow label="안전재고 부족 경보" value={`${lowStockCount}품목`} muted />
        ) : null}
      </ul>
    </KpiCard>
  );
}

function MonitorRow({
  label,
  value,
  muted = false,
}: {
  label: string;
  value: string;
  muted?: boolean;
}) {
  return (
    <li
      className={cn(
        "flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[11px]",
        muted ? "bg-surface text-neutral-700" : "bg-danger/8 text-danger"
      )}
    >
      <span className="inline-flex items-center gap-1.5">
        <span
          className={cn("size-1.5 rounded-full", muted ? "bg-secondary" : "bg-danger")}
          aria-hidden="true"
        />
        {label}
      </span>
      <span className="font-mono font-bold">{value}</span>
    </li>
  );
}

/** 작은 선 그래프 (오늘 결제 흐름) */
function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const max = Math.max(...values, 1);
  const min = Math.min(...values);
  const range = max - min || 1;
  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * 100;
      const y = 26 - ((value - min) / range) * 22;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg viewBox="0 0 100 30" className="h-7 w-24 shrink-0 text-secondary" aria-hidden="true">
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function Missing() {
  return <p className="py-3 text-xs text-neutral-400">데이터를 불러오지 못했어요</p>;
}
