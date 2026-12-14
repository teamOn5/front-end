import { DashboardIcon, type DashboardIconName } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import type { ProductSummary } from "@/service/product/manage/productManagePort";

type CardProps = {
  label: string;
  icon: DashboardIconName;
  danger?: boolean;
  children: React.ReactNode;
  footer: React.ReactNode;
};

function KpiCard({ label, icon, danger, children, footer }: CardProps) {
  return (
    <article
      className={cn(
        "flex min-h-40 flex-col rounded-2xl border bg-white p-5 shadow-[0_6px_24px_-18px_rgba(19,56,38,0.35)]",
        danger ? "border-danger/25 bg-danger/[0.03]" : "border-line-soft"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className={cn("text-xs font-medium", danger ? "text-danger" : "text-neutral-500")}>
          {label}
        </h2>
        <span
          className={cn(
            "grid size-8 place-items-center rounded-lg",
            danger ? "bg-danger/10 text-danger" : "text-neutral-400"
          )}
        >
          <DashboardIcon name={icon} size={16} />
        </span>
      </div>
      <div className="mt-3 flex-1">{children}</div>
      <div className="mt-4 border-t border-line-soft pt-3 text-[11px] text-neutral-500">
        {footer}
      </div>
    </article>
  );
}

/** 상품 및 가용 재고 관리 위 KPI 4개 */
export function ProductKpiCards({ summary }: { summary: ProductSummary }) {
  const number = (value: number) => value.toLocaleString("ko-KR");
  return (
    <section
      aria-label="상품·재고 요약"
      className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4 sm:gap-4"
    >
      <KpiCard
        label="전체 등록 상품"
        icon="list"
        footer={
          <>
            <span className="font-semibold text-secondary">
              판매중 {number(summary.onSaleCount)}
            </span>
            <span className="mx-2 text-line">|</span>
            일시품절 {number(summary.soldOutCount)}
          </>
        }
      >
        <p className="font-display text-[32px] leading-none font-bold text-neutral">
          {number(summary.totalCount)}
          <span className="ml-1.5 text-xs font-medium text-neutral-500">SKU 그룹</span>
        </p>
      </KpiCard>

      <KpiCard
        label="품절 주의 SKU"
        icon="lock"
        danger
        footer={
          <span className="flex items-center gap-1.5 font-medium text-danger">
            <span className="size-1.5 rounded-full bg-danger" aria-hidden="true" />
            안전 재고 임계치 미달
          </span>
        }
      >
        <p className="font-display text-[32px] leading-none font-bold text-danger">
          {String(summary.lowStockSkuCount).padStart(2, "0")}
          <span className="ml-1.5 text-xs font-semibold">품목 위험</span>
        </p>
      </KpiCard>

      <KpiCard
        label="총 보유 재고량"
        icon="box"
        footer={
          <span className="flex items-center justify-between gap-2">
            출고 확정 제외 가용 수량
            <span className="rounded-md bg-tertiary px-2 py-1 font-semibold text-secondary">
              {summary.availableRate}% 가용율
            </span>
          </span>
        }
      >
        <p className="font-display text-[32px] leading-none font-bold text-neutral">
          {number(summary.totalStock)}
          <span className="ml-1.5 text-xs font-medium text-neutral-500">pcs</span>
        </p>
      </KpiCard>

      <KpiCard
        label="오늘의 입출고 변동"
        icon="swap"
        footer={
          <span className="flex items-center gap-1.5">
            <DashboardIcon name="clock" size={13} />
            금일 물류 2차 마감: <strong className="text-neutral">{summary.cutoffTime}</strong>
          </span>
        }
      >
        <dl className="grid grid-cols-2 divide-x divide-line-soft">
          <div className="pr-3">
            <dt className="text-[10px] text-neutral-400">실시간 출고</dt>
            <dd className="mt-1 text-xl font-bold text-neutral">
              -{number(summary.todayOutbound)}
              <span className="ml-1 text-[11px] font-medium text-neutral-500">pcs</span>
            </dd>
          </div>
          <div className="pl-3 text-right">
            <dt className="text-[10px] text-neutral-400">정기 입고</dt>
            <dd className="mt-1 text-xl font-bold text-secondary">
              +{number(summary.todayInbound)}
              <span className="ml-1 text-[11px] font-medium text-neutral-500">pcs</span>
            </dd>
          </div>
        </dl>
      </KpiCard>
    </section>
  );
}
