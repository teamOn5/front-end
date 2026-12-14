import Link from "next/link";

import { studioHref } from "@/config/seller/navigation";
import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/count";
import type { OrderDashboard } from "@/service/order/dashboard/orderDashboardPort";

import { CardBadge, CardUnavailable, DashboardCard } from "./DashboardCard";
import { DashboardIcon, type DashboardIconName } from "./DashboardIcon";
import { RefreshButton } from "./RefreshButton";

type Step = {
  label: string;
  count: number;
  note: string;
  icon: DashboardIconName;
  tone: "default" | "focus" | "danger";
};

/**
 * 주문 처리 상태 파이프라인: 결제완료 → 배송준비 → 배송중 → 배송완료 / 취소·교환 접수
 * 반응형: 2열 → sm 3열 → lg 5열
 */
export function OrderPipelineCard({
  orders,
  shopUuid,
  isOwner,
}: {
  orders: OrderDashboard | null;
  shopUuid: string;
  isOwner: boolean;
}) {
  const steps: Step[] = orders
    ? [
        {
          label: "결제완료",
          count: orders.pipeline.paid,
          note: "금일 실시간 유입분",
          icon: "card",
          tone: "default",
        },
        {
          label: "배송준비",
          count: orders.pipeline.preparing,
          note: "송장 미발급분 대기",
          icon: "box",
          tone: "focus",
        },
        {
          label: "배송중",
          count: orders.pipeline.shipping,
          note: "CJ대한통운 / 우체국",
          icon: "truck",
          tone: "default",
        },
        {
          label: "배송완료",
          count: orders.pipeline.delivered,
          note: "최근 7일 누적",
          icon: "checkDouble",
          tone: "default",
        },
        {
          label: "취소/교환 접수",
          count: orders.pipeline.claimRequested,
          note: isOwner ? "오너 즉시 검토 필요" : "즉시 검토 필요",
          icon: "alert",
          tone: "danger",
        },
      ]
    : [];

  return (
    <DashboardCard
      icon="truck"
      title={isOwner ? "주문 처리 상태 파이프라인" : "실시간 주문 및 배송 현황 파이프라인"}
      titleId="dashboard-order-pipeline"
      description="당일 주문 건의 단계별 이행 상태 및 발송 대기 현황"
      badge={<CardBadge>실시간 주문 및 배송 현황</CardBadge>}
      action={
        <>
          <RefreshButton />
          {orders ? (
            <Link
              href={studioHref(shopUuid, "/orders")}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary-deep px-3 text-xs font-bold text-white transition-colors hover:bg-primary"
            >
              <DashboardIcon name="printer" size={14} />
              운송장 일괄 출력 ({orders.invoicePendingCount}건)
            </Link>
          ) : null}
        </>
      }
    >
      {orders ? (
        <ol className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
          {steps.map((step, index) => (
            <li
              key={step.label}
              className={cn(
                "flex flex-col rounded-xl border p-3 sm:p-4",
                step.tone === "default" && "border-line-soft bg-surface/50",
                step.tone === "focus" && "border-secondary-300 bg-tertiary/50",
                step.tone === "danger" && "border-danger/20 bg-danger/5"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "font-mono text-[10px] font-semibold tracking-wide",
                    step.tone === "danger" ? "text-danger" : "text-neutral-400"
                  )}
                >
                  STEP {String(index + 1).padStart(2, "0")}
                </span>
                <DashboardIcon
                  name={step.icon}
                  size={16}
                  className={step.tone === "danger" ? "text-danger" : "text-neutral-500"}
                />
              </div>
              <p
                className={cn(
                  "mt-2 text-xs font-semibold",
                  step.tone === "danger" ? "text-danger" : "text-neutral-700"
                )}
              >
                {step.label}
              </p>
              <p
                className={cn(
                  "mt-1 font-mono text-2xl font-bold",
                  step.tone === "danger" ? "text-danger" : "text-neutral"
                )}
              >
                {formatCount(step.count)}
                <span className="ml-1 font-sans text-xs font-medium text-neutral-400">건</span>
              </p>
              <p
                className={cn(
                  "mt-2 text-[10px] sm:text-[11px]",
                  step.tone === "focus" && "font-semibold text-secondary",
                  step.tone === "danger" && "font-semibold text-danger",
                  step.tone === "default" && "text-neutral-400"
                )}
              >
                {step.note}
              </p>
            </li>
          ))}
        </ol>
      ) : (
        <CardUnavailable />
      )}
    </DashboardCard>
  );
}
