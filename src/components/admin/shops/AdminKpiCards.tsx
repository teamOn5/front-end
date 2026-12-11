import type { ReactNode } from "react";

import { AdminIcon, type AdminIconName } from "@/components/admin/common/AdminIcon";
import { AdminChip, adminCardClass } from "@/components/admin/common/adminUi";
import { formatCount } from "@/lib/count";
import { formatWon } from "@/lib/money";
import type { AdminPlatformKpi } from "@/service/admin/console/adminConsolePort";

type KpiCardProps = {
  label: string;
  /** 오른쪽 위 아이콘 또는 배지 */
  corner: ReactNode;
  value: string;
  unit?: string;
  side?: ReactNode;
  footer: ReactNode;
};

function KpiCard({ label, corner, value, unit, side, footer }: KpiCardProps) {
  return (
    <article className={`${adminCardClass} flex flex-col p-5`}>
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-[13px] text-neutral-700">{label}</h2>
        {corner}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5">
        <p className="flex items-baseline gap-1">
          <span className="font-display text-[28px] leading-none font-extrabold tracking-tight text-neutral">
            {value}
          </span>
          {unit && <span className="text-xs text-neutral-500">{unit}</span>}
        </p>
        {side}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line-soft pt-3 text-xs">
        {footer}
      </div>
    </article>
  );
}

function CornerIcon({ name }: { name: AdminIconName }) {
  return <AdminIcon name={name} size={18} className="shrink-0 text-neutral-400" />;
}

/** 관리자 KPI 카드 4개 (총 입점 쇼핑몰 · GMV · 실시간 라이브 · 신고/긴급 문의) */
export function AdminKpiCards({ kpi }: { kpi: AdminPlatformKpi }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        label="총 입점 쇼핑몰"
        corner={<CornerIcon name="store" />}
        value={formatCount(kpi.totalShops)}
        unit="개"
        side={
          <AdminChip tone="danger" icon="message">
            대기 {kpi.pendingShops}건
          </AdminChip>
        }
        footer={
          <>
            <span className="font-medium text-secondary">전월 대비 +{kpi.shopGrowthRate}%</span>
            <span className="font-mono text-[11px] text-neutral-500">
              ACTIVE {formatCount(kpi.activeShops)}
            </span>
          </>
        }
      />
      <KpiCard
        label="일일 총 플랫폼 거래액 (GMV)"
        corner={<CornerIcon name="card" />}
        value={formatWon(kpi.dailyGmv)}
        footer={
          <>
            <span className="font-medium text-secondary">
              LIVE 기여도 {kpi.liveContributionRate}%
            </span>
            <span className="text-neutral-500">정산 보류: {kpi.settlementHoldCount}건</span>
          </>
        }
      />
      <KpiCard
        label="실시간 송출 라이브"
        corner={
          <span className="inline-flex items-center gap-1 rounded-md bg-danger/8 px-1.5 py-0.5 text-[10px] font-bold text-danger">
            <span className="size-1.5 rounded-full bg-danger" aria-hidden="true" />
            LIVE
          </span>
        }
        value={String(kpi.liveStreams)}
        unit="스트림"
        side={
          <span className="rounded-full border border-secondary/30 bg-tertiary px-2.5 py-0.5 text-[11px] font-semibold text-secondary">
            서버가용 {kpi.serverAvailability}%
          </span>
        }
        footer={
          <>
            <span className="text-neutral-500">대역폭: {kpi.bandwidthGbps} Gbps</span>
            <span className="font-medium text-secondary">
              Egress {kpi.egressNormal === null ? "-" : kpi.egressNormal ? "정상" : "점검"}
            </span>
          </>
        }
      />
      <KpiCard
        label="플랫폼 신고 / 긴급 문의"
        corner={<CornerIcon name="flag" />}
        value={String(kpi.reports)}
        unit="건"
        side={kpi.reports > 0 ? <AdminChip tone="warning">조치 필요</AdminChip> : null}
        footer={
          <>
            <span className="text-neutral-500">평균 해결시간 {kpi.avgResolveMinutes}m</span>
            <span className="text-neutral-500">스트림 차단 {kpi.blockedStreams}건</span>
          </>
        }
      />
    </div>
  );
}
