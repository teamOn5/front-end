import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";

import { MypageIcon } from "@/components/user/mypage/common/MypageIcon";
import {
  chipClass,
  MypageCard,
  MypageEmpty,
  MypageMain,
  MypagePageHeader,
  MypageSkeleton,
} from "@/components/user/mypage/common/mypageUi";
import { MypageSortSelect } from "@/components/user/mypage/common/MypageSortSelect";
import { CouponCountdown } from "@/components/user/mypage/coupon/CouponCountdown";
import { mypageRoutes } from "@/config/user/mypageNavigation";
import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/count";
import { formatPrice, formatWon } from "@/lib/money";
import { daysUntil, formatDotTime, currentTime } from "@/lib/user/mypageFormat";
import { requireUserViewer } from "@/lib/user/userViewer";
import { myCouponService } from "@/service/coupon/my";
import type { MyCoupon } from "@/service/coupon/my/myCouponPort";

export const metadata: Metadata = {
  title: "쿠폰함 및 혜택 관리 | LIVE PICK",
};

type Tab = "owned" | "past";
type TypeFilter = "all" | "live" | "general";
type Sort = "deadline" | "latest" | "amount";

const SORTS: { value: Sort; label: string }[] = [
  { value: "deadline", label: "마감임박순" },
  { value: "latest", label: "최근 발급순" },
  { value: "amount", label: "할인금액순" },
];

function pick<T extends string>(
  value: string | string[] | undefined,
  allowed: readonly T[],
  fallback: T
): T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

function hrefOf(tab: Tab, type: TypeFilter, sort: Sort) {
  const params = new URLSearchParams();
  if (tab !== "owned") params.set("tab", tab);
  if (type !== "all") params.set("type", type);
  if (sort !== "deadline") params.set("sort", sort);
  const query = params.toString();
  return query ? `${mypageRoutes.coupons}?${query}` : mypageRoutes.coupons;
}

/** 쿠폰 한 장의 할인 값 (정렬·총 혜택 가치) */
function couponValue(coupon: MyCoupon) {
  if (coupon.discountType === "FIXED") return coupon.discountAmount ?? 0;
  return coupon.maxDiscountAmount ?? 0;
}

/**
 * 쿠폰함 및 혜택 관리 (/mypage/coupons?tab=past&type=live&sort=latest)
 * - 쿠폰 목록: coupon-service GET /api/v1/coupons/me
 *   백엔드 응답에 쇼핑몰 이름·쿠폰 종류(라이브 전용/일반)가 없어서, 진짜 API 면 그 부분은 빈 값이다
 * - 이번 달 절약 금액: 백엔드 API 가 없어 진짜 모드에서는 "-"
 */
export default function MypageCouponsPage({ searchParams }: PageProps<"/mypage/coupons">) {
  return (
    <Suspense fallback={<MypageSkeleton />}>
      <CouponsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function CouponsContent({
  searchParams,
}: Pick<PageProps<"/mypage/coupons">, "searchParams">) {
  const params = await searchParams;
  const tab = pick(params.tab, ["owned", "past"] as const, "owned");
  const type = pick(params.type, ["all", "live", "general"] as const, "all");
  const sort = pick(params.sort, ["deadline", "latest", "amount"] as const, "deadline");

  const viewer = await requireUserViewer(mypageRoutes.coupons);
  await connection();
  const service = myCouponService();
  const [issued, used, expired, savings] = await Promise.all([
    service.getMyCoupons(viewer, { status: "ISSUED", page: 0, size: 50 }),
    service.getMyCoupons(viewer, { status: "USED", page: 0, size: 50 }),
    service.getMyCoupons(viewer, { status: "EXPIRED", page: 0, size: 50 }),
    service.getSavings(viewer),
  ]);
  const now = currentTime();

  const owned = issued.data?.content ?? [];
  const past = [...(used.data?.content ?? []), ...(expired.data?.content ?? [])];
  const ownedCount = issued.data?.totalElements ?? owned.length;
  const pastCount = (used.data?.totalElements ?? 0) + (expired.data?.totalElements ?? 0);
  const failed = [issued, used, expired].find((response) => !response.data);

  const within = (coupon: MyCoupon, days: number) => {
    const left = daysUntil(coupon.expiresAt, now);
    return left !== null && left >= 0 && left <= days;
  };
  const urgent = owned.filter((coupon) => within(coupon, 3));
  const expiring = owned.filter((coupon) => within(coupon, 7));
  const usableRate = owned.length
    ? Math.round((owned.filter((c) => c.usable).length / owned.length) * 100)
    : 0;

  const base = tab === "owned" ? owned : past;
  const counts = {
    all: base.length,
    live: base.filter((coupon) => coupon.couponType === "LIVE").length,
    general: base.filter((coupon) => coupon.couponType === "GENERAL").length,
  };
  const list = base
    .filter((coupon) => {
      if (type === "live") return coupon.couponType === "LIVE";
      if (type === "general") return coupon.couponType === "GENERAL";
      return true;
    })
    .sort((a, b) => {
      if (sort === "latest") return b.issuedAt.localeCompare(a.issuedAt);
      if (sort === "amount") return couponValue(b) - couponValue(a);
      return (a.expiresAt ?? "9999").localeCompare(b.expiresAt ?? "9999");
    });

  return (
    <MypageMain>
      <MypagePageHeader
        crumbs={[
          { label: "마이페이지", href: mypageRoutes.home },
          { label: "혜택 관리" },
          { label: "쿠폰함" },
        ]}
        title="쿠폰함 및 혜택 관리"
        description="보유 중인 할인 쿠폰 내역을 확인하고, 쇼핑몰 및 라이브 전용 쿠폰을 발급받아 결제 시 즉시 할인 혜택을 적용하세요."
      />

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          label="사용 가능한 쿠폰"
          badge={
            urgent.length > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fde8e8] px-2.5 py-0.5 text-[11px] font-semibold text-danger">
                <span className="size-1.5 rounded-full bg-danger" />
                D-3 임박 {urgent.length}장
              </span>
            )
          }
          value={
            <>
              <span className="font-mono text-[34px] text-neutral">{ownedCount}</span>
              <span className="text-sm text-neutral-700">장</span>
            </>
          }
          footer={[
            "즉시 적용 가능",
            <span key="rate" className="font-mono text-secondary">
              {usableRate}% Active
            </span>,
          ]}
        />
        <StatCard
          label="이번 달 절약 금액"
          badge={savings.data && <Sparkline points={savings.data.trend} />}
          value={
            <span className="font-mono text-[34px] text-neutral">
              {savings.data ? formatWon(savings.data.monthSavedAmount) : "-"}
            </span>
          }
          footer={[
            "전월 대비",
            <span key="diff" className="font-mono text-secondary">
              {savings.data
                ? growth(savings.data.monthSavedAmount, savings.data.previousMonthSavedAmount)
                : "-"}
            </span>,
          ]}
        />
        <StatCard
          label="소멸 예정 쿠폰 (7일 내)"
          badge={
            <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-neutral-700">
              ALERT
            </span>
          }
          value={
            <>
              <span className="font-mono text-[34px] text-danger">{expiring.length}</span>
              <span className="text-sm text-neutral-700">장</span>
            </>
          }
          footer={[
            "총 혜택 가치",
            <span key="value" className="font-mono text-danger">
              {formatWon(expiring.reduce((sum, coupon) => sum + couponValue(coupon), 0))} 상당
            </span>,
          ]}
        />
      </div>

      <MypageCard className="mt-10 px-4 py-4 sm:px-4">
        <div className="flex flex-wrap gap-2">
          <Link href={hrefOf("owned", "all", sort)} className={tabClass(tab === "owned")}>
            보유 쿠폰 <TabCount active={tab === "owned"}>{ownedCount}</TabCount>
          </Link>
          <Link href={hrefOf("past", "all", sort)} className={tabClass(tab === "past")}>
            사용 완료 / 만료 <TabCount active={tab === "past"}>{pastCount}</TabCount>
          </Link>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <Link href={hrefOf(tab, "all", sort)} className={chipClass(type === "all")}>
              전체 ({counts.all})
            </Link>
            {/* 백엔드 응답에 쿠폰 종류가 없으면 종류 필터를 숨긴다 */}
            {base.some((coupon) => coupon.couponType) && (
              <>
                <Link href={hrefOf(tab, "live", sort)} className={chipClass(type === "live")}>
                  라이브 전용 ({counts.live})
                </Link>
                <Link href={hrefOf(tab, "general", sort)} className={chipClass(type === "general")}>
                  일반 쇼핑몰 ({counts.general})
                </Link>
              </>
            )}
          </div>
          <label className="flex items-center gap-2 text-xs text-neutral-700">
            정렬:
            <MypageSortSelect
              label="정렬"
              value={sort}
              options={SORTS.map((option) => ({
                ...option,
                href: hrefOf(tab, type, option.value),
              }))}
            />
          </label>
        </div>
      </MypageCard>

      {failed && (
        <p className="mt-4 text-sm text-danger">{failed.message || "쿠폰을 불러오지 못했어요."}</p>
      )}

      <div className="mt-6 flex flex-col gap-4">
        {list.length === 0 && (
          <MypageEmpty>
            {tab === "owned" ? "보유 중인 쿠폰이 없어요." : "사용했거나 만료된 쿠폰이 없어요."}
          </MypageEmpty>
        )}
        {list.map((coupon) => (
          <CouponCard key={coupon.userCouponId} coupon={coupon} now={now} past={tab === "past"} />
        ))}
      </div>

      <MypageCard className="mt-10 px-6 py-6">
        <details open className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-lg text-neutral">
              <MypageIcon name="shieldCheck" size={20} />
              쿠폰 이용 안내 및 정책
            </span>
            <span className="flex items-center gap-1 text-xs text-neutral-700">
              상세 보기
              <span className="transition-transform group-open:rotate-180">
                <MypageIcon name="chevronDown" size={14} />
              </span>
            </span>
          </summary>
          <ul className="mt-5 flex flex-col gap-2.5 rounded-xl bg-surface px-5 py-4 text-xs text-neutral-700">
            {[
              [
                "1회 결제당 적용 규칙:",
                "주문이나 장바구니에서 쇼핑몰 당 한개의 쿠폰을 적용가능합니다.",
              ],
              [
                "주문 취소 및 반품 시 쿠폰 복원:",
                "결제 실패나 단순 변심 주문 취소의 경우 발급 당시의 유효기간 내에 한하여 즉시 자동 재발급(복원)됩니다.",
              ],
              ["쿠폰 주의사항:", "판매자가 정한 유효기간이 지나면 자동으로 만료처리됩니다."],
            ].map(([title, body]) => (
              <li key={title} className="flex items-start gap-2">
                <span className="text-secondary">
                  <MypageIcon name="checkCircle" size={16} />
                </span>
                <span>
                  <b className="font-semibold text-neutral">{title}</b> {body}
                </span>
              </li>
            ))}
          </ul>
        </details>
      </MypageCard>
    </MypageMain>
  );
}

function tabClass(active: boolean) {
  return cn(
    "inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm transition-colors",
    active ? "bg-primary text-white" : "text-neutral-700 hover:bg-surface"
  );
}

function TabCount({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <span
      className={cn(
        "rounded px-1.5 py-0.5 font-mono text-xs",
        active ? "bg-white/15 text-white" : "bg-surface text-neutral-700"
      )}
    >
      {children}
    </span>
  );
}

function growth(current: number, previous: number) {
  if (previous <= 0) return "-";
  const rate = ((current - previous) / previous) * 100;
  return `${rate >= 0 ? "↑+" : "↓"}${rate.toFixed(1)}%`;
}

function Sparkline({ points }: { points: number[] }) {
  if (points.length < 2) return null;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const span = max - min || 1;
  const coords = points.map((point, index) => [
    (index / (points.length - 1)) * 60,
    18 - ((point - min) / span) * 16,
  ]);
  const [lastX, lastY] = coords[coords.length - 1];
  return (
    <svg width="64" height="22" viewBox="-2 0 66 22" aria-hidden="true" className="text-secondary">
      <polyline
        points={coords.map(([x, y]) => `${x},${y}`).join(" ")}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx={lastX} cy={lastY} r="2.5" fill="currentColor" />
    </svg>
  );
}

function StatCard({
  label,
  badge,
  value,
  footer,
}: {
  label: string;
  badge: ReactNode;
  value: ReactNode;
  footer: [ReactNode, ReactNode];
}) {
  return (
    <MypageCard className="overflow-hidden">
      <div className="px-6 pt-6 pb-4">
        <div className="flex items-start justify-between gap-2">
          <p className="text-xs text-neutral-700">{label}</p>
          {badge}
        </div>
        <p className="mt-4 flex items-baseline gap-1.5">{value}</p>
      </div>
      <div className="flex items-center justify-between bg-surface/70 px-6 py-3 text-xs text-neutral-700">
        {footer[0]}
        {footer[1]}
      </div>
    </MypageCard>
  );
}

function CouponCard({ coupon, now, past }: { coupon: MyCoupon; now: number; past: boolean }) {
  const live = coupon.couponType === "LIVE";
  const days = daysUntil(coupon.expiresAt, now);
  const fixed = coupon.discountType === "FIXED";
  const tag = "rounded px-2 py-0.5 text-[11px]";
  return (
    <MypageCard
      as="article"
      className={cn(
        "flex flex-col gap-5 border-l-4 px-6 py-6 sm:flex-row sm:items-center sm:justify-between",
        live ? "border-danger" : "border-primary",
        past && "border-neutral-300 opacity-70"
      )}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-1.5">
          {coupon.couponType && (
            <span
              className={cn(
                tag,
                live ? "bg-[#fde8e8] font-semibold text-danger" : "bg-surface text-neutral-700"
              )}
            >
              {live ? "LIVE 한정" : "일반 쇼핑몰"}
            </span>
          )}
          {past ? (
            <span className={cn(tag, "bg-surface text-neutral-700")}>
              {coupon.status === "USED" ? "사용 완료" : "기간 만료"}
            </span>
          ) : (
            days !== null && (
              <span className={cn(tag, "bg-accent-soft font-mono font-semibold text-secondary")}>
                {days === 0 ? "D-DAY" : `D-${days}`}
              </span>
            )
          )}
          {coupon.shopName && (
            <span className={cn(tag, "bg-surface text-neutral-700")}>{coupon.shopName}</span>
          )}
          {coupon.liveId && (
            <span className={cn(tag, "bg-surface text-neutral-700")}>{coupon.liveId}</span>
          )}
        </div>
        <h2 className="mt-2 text-[22px] font-light text-neutral">{coupon.couponName}</h2>
        <ul className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-700">
          {coupon.minimumOrderAmount ? (
            <li className="flex items-center gap-1">
              <MypageIcon name="receipt" size={14} />
              {formatPrice(coupon.minimumOrderAmount)} 이상 결제 시 사용 가능
            </li>
          ) : null}
          <li className="flex items-center gap-1">
            <MypageIcon name="store" size={14} />
            해당 쇼핑몰 전 상품 적용 가능
          </li>
          {coupon.maxDiscountAmount ? (
            <li>최대 {formatPrice(coupon.maxDiscountAmount)} 할인</li>
          ) : null}
        </ul>
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-700">
          <span>유효기간: {formatDotTime(coupon.expiresAt)}까지</span>
          {!past && coupon.expiresAt && (
            <span className="flex items-center gap-1 text-danger">
              <MypageIcon name="clock" size={14} />
              남은시간: <CouponCountdown expiresAt={coupon.expiresAt} initialNow={now} />
            </span>
          )}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-start gap-1 sm:items-end">
        <p className="font-mono text-[30px] text-neutral">
          {fixed
            ? formatWon(coupon.discountAmount ?? 0)
            : `${formatCount(coupon.discountRate ?? 0)}%`}
        </p>
        <p className="text-xs text-neutral-700">{fixed ? "정액 할인" : "정률 할인"}</p>
        {coupon.shopId && !past ? (
          <Link
            href={`/shops/${encodeURIComponent(coupon.shopId)}`}
            className="mt-2 rounded-lg bg-accent-soft px-6 py-2 text-xs font-medium text-secondary hover:bg-tertiary"
          >
            쇼핑몰 바로가기
          </Link>
        ) : null}
      </div>
    </MypageCard>
  );
}
