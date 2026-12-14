"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useTransition } from "react";

import { claimShopCouponsAction } from "@/actions/shop/storefrontActions";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { Icon } from "@/components/shared/ui/Icon";
import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/count";
import { formatWon } from "@/lib/money";
import { shopLoginHref } from "@/lib/shop/shopRoutes";
import type { ShopCoupon } from "@/service/coupon/shop/shopCouponPort";

import { ShopSectionHeading } from "../common/ShopSectionHeading";

type ShopCouponSectionProps = {
  shopUuid: string;
  coupons: ShopCoupon[];
  loggedIn: boolean;
  subscribed: boolean;
  /** 로그인했는데 목록을 못 불러왔을 때 */
  failed?: boolean;
};

function amountLabel(coupon: ShopCoupon) {
  if (coupon.discountType === "PERCENT") return `${coupon.discountRate ?? 0}%`;
  return formatWon(coupon.discountAmount ?? 0);
}

function dDay(endAt: string) {
  const days = Math.ceil((Date.parse(endAt) - Date.now()) / 86_400_000);
  return days <= 0 ? "D-DAY" : `D-${days}`;
}

/**
 * 스토어 쿠폰 3장
 * - 비회원: 쿠폰은 보이지만 [쿠폰 다운]·[한번에 받기]는 로그인 링크 (절대 받을 수 없다)
 * - 구독자 전용 쿠폰: 구독 전이면 [구독 후 다운] 으로 막는다
 */
export function ShopCouponSection({
  shopUuid,
  coupons,
  loggedIn,
  subscribed,
  failed,
}: ShopCouponSectionProps) {
  const pathname = usePathname();
  const [claimed, setClaimed] = useState(
    () => new Set(coupons.filter((coupon) => coupon.isClaimed).map((coupon) => coupon.shopCouponId))
  );
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  const loginHref = shopLoginHref(pathname);
  const canClaim = (coupon: ShopCoupon) =>
    !coupon.soldOut && !claimed.has(coupon.shopCouponId) && (subscribed || !coupon.subscriberOnly);
  const claimableIds = coupons.filter(canClaim).map((coupon) => coupon.shopCouponId);

  function claim(ids: string[], key: string) {
    setMessage(null);
    setPendingId(key);
    startTransition(async () => {
      const result = await claimShopCouponsAction(shopUuid, ids);
      setPendingId(null);
      if (!result.ok) {
        setMessage({ tone: "error", text: result.message });
        return;
      }
      setClaimed((prev) => new Set([...prev, ...result.data]));
      setMessage({
        tone: "ok",
        text: `쿠폰 ${result.data.length}장을 받았어요. 마이페이지 쿠폰함에서 확인하세요.`,
      });
    });
  }

  const claimAllClass =
    "inline-flex h-8 items-center gap-1 rounded-full border border-line bg-white px-3 text-[11px] font-semibold text-neutral-700 transition-colors hover:bg-tertiary disabled:opacity-50";

  const claimAll = !loggedIn ? (
    <Link href={loginHref} className={claimAllClass}>
      <DashboardIcon name="download" size={12} />
      로그인하고 쿠폰 받기
    </Link>
  ) : (
    <button
      type="button"
      onClick={() => claim(claimableIds, "all")}
      disabled={pending || claimableIds.length === 0}
      className={claimAllClass}
    >
      <Icon name="check" size={12} />
      {coupons.length === 0
        ? "받을 수 있는 쿠폰이 없어요"
        : claimableIds.length === 0
          ? "모든 쿠폰을 받았어요"
          : "전체 쿠폰 한번에 받기"}
    </button>
  );

  return (
    <section aria-labelledby="shop-coupons-title">
      <ShopSectionHeading
        eyebrow={subscribed ? "SUBSCRIBER PRIVILEGES" : "VOUCHER & PROMOTION"}
        title={subscribed ? "스토어 쿠폰 다운받기" : "스토어 할인 쿠폰"}
        titleId="shop-coupons-title"
        aside={claimAll}
      />

      {coupons.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-white/60 px-4 py-10 text-center text-xs text-neutral-500">
          {!loggedIn
            ? "로그인하면 받을 수 있는 쿠폰을 볼 수 있어요."
            : failed
              ? "쿠폰을 불러오지 못했어요."
              : "받을 수 있는 쿠폰이 없어요."}
        </p>
      ) : null}

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
        {coupons.map((coupon) => {
          const isClaimed = claimed.has(coupon.shopCouponId);
          const locked = coupon.subscriberOnly && !subscribed;
          // 구독 후 화면: 구독자 전용 쿠폰을 진하게 강조 (디자인)
          const highlight = subscribed && coupon.subscriberOnly;
          return (
            <li
              key={coupon.shopCouponId}
              className={cn(
                "flex flex-col rounded-2xl border p-5",
                highlight ? "border-primary bg-primary text-white" : "border-line-soft bg-white"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={cn(
                    "font-display text-[9px] font-bold tracking-[0.12em]",
                    highlight
                      ? "text-accent-soft"
                      : "rounded bg-surface px-1.5 py-0.5 text-secondary"
                  )}
                >
                  {coupon.tagLabel}
                </span>
                <span
                  className={cn(
                    "font-mono text-[10px] font-semibold",
                    highlight
                      ? "text-white/70"
                      : coupon.sideNote === "수량 한정"
                        ? "text-danger"
                        : "text-neutral-500"
                  )}
                  suppressHydrationWarning
                >
                  {coupon.subscriberOnly ? "구독자 전용" : (coupon.sideNote ?? dDay(coupon.endAt))}
                </span>
              </div>
              <p className="mt-3 font-mono text-[28px] font-bold tracking-tight">
                {amountLabel(coupon)}
              </p>
              <p
                className={cn(
                  "mt-1 text-sm font-semibold",
                  highlight ? "text-white" : "text-neutral"
                )}
              >
                {coupon.couponName}
              </p>
              <p
                className={cn(
                  "mt-0.5 text-[11px]",
                  highlight ? "text-white/70" : "text-neutral-500"
                )}
              >
                {coupon.couponDescription}
                {coupon.minimumOrderAmount
                  ? `${coupon.couponDescription ? ", " : ""}${formatCount(coupon.minimumOrderAmount)}원 이상 구매 시`
                  : ""}
              </p>

              <div
                className={cn(
                  "mt-5 flex items-center justify-between gap-2 border-t pt-3",
                  highlight ? "border-white/15" : "border-line-soft"
                )}
              >
                <span
                  className={cn("text-[10px]", highlight ? "text-white/60" : "text-neutral-400")}
                >
                  {coupon.footNote}
                </span>
                <CouponButton
                  loggedIn={loggedIn}
                  loginHref={loginHref}
                  claimed={isClaimed}
                  soldOut={coupon.soldOut}
                  locked={locked}
                  pending={pendingId === coupon.shopCouponId || pendingId === "all"}
                  highlight={highlight}
                  onClaim={() => claim([coupon.shopCouponId], coupon.shopCouponId)}
                />
              </div>
            </li>
          );
        })}
      </ul>

      {message && (
        <p
          role={message.tone === "error" ? "alert" : "status"}
          className={cn(
            "mt-3 text-xs",
            message.tone === "error" ? "text-danger" : "text-secondary"
          )}
        >
          {message.text}
        </p>
      )}
    </section>
  );
}

function CouponButton({
  loggedIn,
  loginHref,
  claimed,
  soldOut,
  locked,
  pending,
  highlight,
  onClaim,
}: {
  loggedIn: boolean;
  loginHref: string;
  claimed: boolean;
  soldOut: boolean;
  locked: boolean;
  pending: boolean;
  highlight: boolean;
  onClaim: () => void;
}) {
  const base =
    "inline-flex h-8 shrink-0 items-center gap-1 rounded-lg px-3 text-[11px] font-bold transition-colors disabled:cursor-not-allowed";
  const tone = highlight
    ? "bg-accent text-primary hover:bg-accent-soft"
    : "bg-surface text-neutral hover:bg-tertiary";

  if (!loggedIn) {
    return (
      <Link href={loginHref} className={cn(base, tone)}>
        로그인 후 다운
      </Link>
    );
  }
  if (claimed) {
    return (
      <span
        className={cn(base, highlight ? "bg-white/15 text-white" : "bg-tertiary text-secondary")}
      >
        <Icon name="check" size={12} />
        받음
      </span>
    );
  }
  if (soldOut) {
    return <span className={cn(base, "bg-neutral-100 text-neutral-400")}>소진</span>;
  }
  if (locked) {
    return (
      <span
        className={cn(base, "bg-neutral-100 text-neutral-500")}
        title="스토어를 구독하면 받을 수 있어요"
      >
        구독 후 다운
      </span>
    );
  }
  return (
    <button type="button" onClick={onClaim} disabled={pending} className={cn(base, tone)}>
      {pending ? "받는 중…" : "쿠폰 다운"}
    </button>
  );
}
