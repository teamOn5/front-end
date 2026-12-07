import type { ReactNode } from "react";

import { studioCardClass } from "@/components/seller/common/studioUi";
import { DashboardIcon, type DashboardIconName } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import type { ProductSummary } from "@/service/product/manage/productManagePort";

type KpiProps = {
  label: string;
  icon: DashboardIconName;
  value: ReactNode;
  unit: string;
  foot: ReactNode;
  warning?: boolean;
};

function Kpi({ label, icon, value, unit, foot, warning }: KpiProps) {
  return (
    <div className={cn(studioCardClass, "p-5", warning && "border-danger/40")}>
      <div className="flex items-start justify-between gap-2">
        <p className={cn("text-xs font-medium", warning ? "text-danger" : "text-neutral-500")}>
          {label}
        </p>
        <span
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-lg",
            warning ? "bg-danger/10 text-danger" : "bg-surface text-neutral-700"
          )}
        >
          <DashboardIcon name={icon} size={17} />
        </span>
      </div>
      <p className="mt-2 flex flex-wrap items-baseline gap-x-1.5">
        <span
          className={cn(
            "text-[32px] leading-none font-bold",
            warning ? "text-danger" : "text-neutral"
          )}
        >
          {value}
        </span>
        <span className="text-[11px] text-neutral-500">{unit}</span>
      </p>
      <div className="mt-3 text-[11px]">{foot}</div>
    </div>
  );
}

/** 총 활성 상품 / 품절 임박 경고 / 오늘 신규 주문 / 라이브 연동률 */
export function ProductKpiCards({ summary }: { summary: ProductSummary }) {
  return (
    <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4 sm:gap-4">
      <Kpi
        label="총 활성 상품"
        icon="bag"
        value={summary.activeCount.toLocaleString("ko-KR")}
        unit="개 상품 판매중"
        foot={
          <span className="inline-flex items-center gap-1 text-secondary">
            <DashboardIcon name="trendUp" size={13} />
            전월 대비 <b>{summary.activeDiff}개</b> 증가
          </span>
        }
      />
      <Kpi
        label="품절 임박 경고"
        icon="alert"
        value={summary.lowStock.length}
        unit="품목 발주 필요"
        warning
        foot={
          <span className="inline-flex items-center gap-1.5 text-danger">
            <span className="size-1.5 rounded-full bg-danger" aria-hidden="true" />
            안전재고(5개 미만) 도달
          </span>
        }
      />
      <Kpi
        label="오늘 신규 주문"
        icon="bag"
        value={summary.todayNewOrders}
        unit="건 접수 완료"
        foot={
          <span className="inline-flex items-center gap-1 text-neutral-500">
            <DashboardIcon name="clock" size={13} />
            최근 주문 {summary.latestOrderMinutesAgo}분 전
          </span>
        }
      />
      <Kpi
        label="라이브 연동률"
        icon="sync"
        value={`${summary.liveLinkRate}%`}
        unit="숏폼 & 큐레이션"
        foot={
          <span className="inline-flex items-center gap-1.5 text-neutral-700">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
            스튜디오 실시간 송출 대응
          </span>
        }
      />
    </div>
  );
}
