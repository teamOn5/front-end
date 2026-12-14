import Link from "next/link";

import { AdminIcon } from "@/components/admin/common/AdminIcon";
import { AdminChip, adminCardClass } from "@/components/admin/common/adminUi";
import { AdminKpiCards } from "@/components/admin/shops/AdminKpiCards";
import { SHOP_REVIEW_STATUS_TONE } from "@/components/admin/shops/reviewTone";
import { adminLinks } from "@/config/admin/navigation";
import { formatAdminDateTime, formatElapsed } from "@/lib/admin/adminFormat";
import { cn } from "@/lib/cn";
import { formatWon } from "@/lib/money";
import type { AdminDashboardHome as Dashboard } from "@/service/admin/console/adminConsolePort";
import {
  SHOP_REVIEW_STATUS_LABEL,
  type ShopApplicationSummary,
} from "@/service/admin/review/shopReviewPort";

type AdminDashboardHomeProps = {
  dashboard: Dashboard;
  /** 결론 안 난 입점 신청 (최근 순) */
  waiting: ShopApplicationSummary[];
  now: number;
};

const TODO_TONE = {
  danger: "bg-danger/8 text-danger",
  warning: "bg-amber-50 text-amber-700",
  info: "bg-tertiary text-secondary",
} as const;

/** 대시보드 홈: KPI · 처리할 일 · 거래액 추이 · 입점 대기 · 서버 상태 · 운영 기록 */
export function AdminDashboardHome({ dashboard, waiting, now }: AdminDashboardHomeProps) {
  const maxGmv = Math.max(1, ...dashboard.gmvTrend.map((day) => day.amount));

  return (
    <div className="flex flex-col gap-6">
      <AdminKpiCards kpi={dashboard.kpi} />

      {/* 처리할 일 */}
      <section aria-label="처리할 일" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {dashboard.todos.map((todo) => (
          <Link
            key={todo.key}
            href={todo.href}
            className={cn(
              adminCardClass,
              "flex items-center justify-between gap-2 px-4 py-3.5 transition-colors hover:border-secondary"
            )}
          >
            <span className="text-[13px] text-neutral-700">{todo.label}</span>
            <span
              className={cn("rounded-full px-2.5 py-0.5 text-sm font-bold", TODO_TONE[todo.tone])}
            >
              {todo.count}
            </span>
          </Link>
        ))}
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        {/* 거래액 추이 */}
        <section className={cn(adminCardClass, "p-5 sm:p-6")} aria-label="최근 7일 플랫폼 거래액">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold text-neutral">최근 7일 플랫폼 거래액 (GMV)</h2>
            <AdminChip tone="muted">단위: 원</AdminChip>
          </div>
          <ol className="mt-6 flex h-48 items-end gap-2 sm:gap-4">
            {dashboard.gmvTrend.map((day, index) => {
              const last = index === dashboard.gmvTrend.length - 1;
              return (
                <li
                  key={day.label}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                >
                  <span className="hidden font-mono text-[10px] text-neutral-500 sm:block">
                    {(day.amount / 100_000_000).toFixed(2)}억
                  </span>
                  <span
                    className={cn(
                      "w-full max-w-12 rounded-t-md",
                      last ? "bg-primary" : "bg-secondary/35"
                    )}
                    style={{ height: `${Math.round((day.amount / maxGmv) * 100)}%` }}
                    title={formatWon(day.amount)}
                  />
                  <span
                    className={cn(
                      "text-xs",
                      last ? "font-semibold text-primary" : "text-neutral-500"
                    )}
                  >
                    {day.label}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>

        {/* 서버 상태 */}
        <section className={cn(adminCardClass, "p-5 sm:p-6")} aria-label="서비스 상태">
          <h2 className="flex items-center gap-2 text-[15px] font-semibold text-neutral">
            <AdminIcon name="server" size={18} className="text-primary" />
            서비스 상태
          </h2>
          <ul className="mt-4 flex flex-col divide-y divide-line-soft">
            {dashboard.services.map((service) => (
              <li
                key={service.name}
                className="flex items-center justify-between gap-2 py-3 text-[13px]"
              >
                <span className="flex items-center gap-2 text-neutral">
                  <span
                    className={cn(
                      "size-2 rounded-full",
                      service.status === "UP" ? "bg-accent" : "bg-amber-500"
                    )}
                    aria-hidden="true"
                  />
                  {service.name}
                </span>
                <span className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-neutral-500">
                    {service.latencyMs}ms
                  </span>
                  <AdminChip tone={service.status === "UP" ? "green" : "warning"}>
                    {service.status === "UP" ? "정상" : "응답 이상"}
                  </AdminChip>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        {/* 입점 대기 */}
        <section className={cn(adminCardClass, "p-5 sm:p-6")} aria-label="입점 심사 대기">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold text-neutral">입점 심사 대기</h2>
            <Link
              href={adminLinks.shops}
              className="flex items-center gap-1 text-xs text-neutral-500 hover:text-secondary"
            >
              전체 보기
              <AdminIcon name="chevronRight" size={13} />
            </Link>
          </div>
          <ul className="mt-3 flex flex-col divide-y divide-line-soft">
            {waiting.length === 0 && (
              <li className="py-8 text-center text-[13px] text-neutral-500">
                대기 중인 입점 신청 0건
              </li>
            )}
            {waiting.slice(0, 5).map((row) => (
              <li key={row.applicationId}>
                <Link
                  href={adminLinks.shopDetail(row.applicationId)}
                  className="flex items-center justify-between gap-3 py-3 hover:text-secondary"
                >
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5 truncate text-[13px] font-medium text-neutral">
                      {row.shopName}
                      {row.priority && (
                        <AdminIcon name="star" size={12} className="shrink-0 text-yellow-500" />
                      )}
                    </span>
                    <span className="block font-mono text-[11px] text-neutral-400">
                      {row.applicationId} · {formatElapsed(row.submittedAt, now)}
                    </span>
                  </span>
                  <AdminChip tone={SHOP_REVIEW_STATUS_TONE[row.status]}>
                    {SHOP_REVIEW_STATUS_LABEL[row.status]}
                  </AdminChip>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* 운영 기록 */}
        <section className={cn(adminCardClass, "p-5 sm:p-6")} aria-label="최근 운영 기록">
          <h2 className="flex items-center gap-2 text-[15px] font-semibold text-neutral">
            <AdminIcon name="history" size={18} className="text-primary" />
            최근 운영 기록
          </h2>
          <ol className="mt-3 flex flex-col divide-y divide-line-soft">
            {dashboard.activities.length === 0 && (
              <li className="py-8 text-center text-[13px] text-neutral-500">운영 기록 0건</li>
            )}
            {dashboard.activities.map((activity) => (
              <li
                key={activity.id}
                className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-3"
              >
                <span className="text-[13px] break-keep text-neutral">
                  <span className="mr-1.5 font-mono text-[11px] text-secondary">
                    {activity.actor}
                  </span>
                  {activity.text}
                </span>
                <span className="shrink-0 font-mono text-[11px] text-neutral-400">
                  {formatAdminDateTime(activity.at)}
                </span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
