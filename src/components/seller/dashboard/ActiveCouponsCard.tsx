import Link from "next/link";

import { studioHref } from "@/config/seller/navigation";
import { cn } from "@/lib/cn";
import type { ActiveCoupon } from "@/service/coupon/dashboard/couponDashboardPort";

import { CardUnavailable, DashboardCard } from "./DashboardCard";
import { couponDeadline } from "./dashboardFormat";

/** 진행 중 쿠폰 현황 (직원 대시보드): 이름 · 소진율 · 남은 수량 · 마감 */
export function ActiveCouponsCard({
  coupons,
  shopUuid,
  now,
}: {
  coupons: ActiveCoupon[] | null;
  shopUuid: string;
  /** 지금 시각 (마감까지 남은 날 계산) */
  now: number;
}) {
  return (
    <DashboardCard
      icon="ticket"
      title="진행 중 쿠폰 현황"
      titleId="dashboard-active-coupons"
      action={
        <Link
          href={studioHref(shopUuid, "/coupons")}
          className="text-xs font-semibold text-secondary hover:text-primary"
        >
          + 쿠폰 발행
        </Link>
      }
    >
      {coupons ? (
        coupons.length > 0 ? (
          <ul className="space-y-2.5">
            {coupons.map((coupon) => {
              const total = coupon.totalCount;
              const usage = total ? Math.round((coupon.issuedCount / total) * 100) : 0;
              const deadline = couponDeadline(coupon.endsAt, now);
              return (
                <li key={coupon.couponId} className="rounded-xl border border-line-soft p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="min-w-0 text-[13px] font-bold text-neutral">{coupon.name}</p>
                    <span
                      className={cn(
                        "shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold",
                        usage >= 80 ? "bg-primary-deep text-white" : "bg-tertiary text-primary"
                      )}
                    >
                      {total === null ? "무제한" : `소진율 ${usage}%`}
                    </span>
                  </div>
                  <div
                    className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface"
                    role="progressbar"
                    aria-valuenow={usage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${coupon.name} 소진율`}
                  >
                    <span
                      className="block h-full rounded-full bg-secondary"
                      style={{ width: `${usage}%` }}
                    />
                  </div>
                  <p className="mt-2 flex items-center justify-between gap-2 text-[11px] text-neutral-500">
                    {total === null ? (
                      <span>
                        발급:{" "}
                        <strong className="font-mono text-neutral-700">
                          {coupon.issuedCount}장
                        </strong>
                      </span>
                    ) : (
                      <span>
                        남은 수량:{" "}
                        <strong className="font-mono text-neutral-700">
                          {total - coupon.issuedCount}장
                        </strong>{" "}
                        / 총 {total}장
                      </span>
                    )}
                    <span className={deadline.urgent ? "font-semibold text-danger" : undefined}>
                      {deadline.label}
                    </span>
                  </p>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="py-6 text-center text-xs text-neutral-500">진행 중인 쿠폰이 없어요.</p>
        )
      ) : (
        <CardUnavailable />
      )}
    </DashboardCard>
  );
}
