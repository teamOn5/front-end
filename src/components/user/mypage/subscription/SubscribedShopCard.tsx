"use client";

import Link from "next/link";
import { useState, useTransition } from "react";

import { toggleLiveReservationAction, unsubscribeShopAction } from "@/actions/user/mypageActions";
import { MypageIcon } from "@/components/user/mypage/common/MypageIcon";
import { ShopLogo, ShopProductTile } from "@/components/user/mypage/dashboard/SubscriptionFeed";
import { cn } from "@/lib/cn";
import { formatHourMinute, relativeDayLabel } from "@/lib/user/mypageFormat";
import type { SubscribedShop } from "@/service/shop/mySubscription/mySubscriptionPort";

/** 쇼핑몰 구독 관리의 쇼핑몰 카드 (다음 라이브 · 최신 등록 상품 · 스토어 홈) */
export function SubscribedShopCard({
  shop,
  now,
  compact,
}: {
  shop: SubscribedShop;
  now: number;
  /** 목록 보기: 상품 칸을 접는다 */
  compact: boolean;
}) {
  const live = shop.nextLive;
  const [reserved, setReserved] = useState(live?.reserved ?? false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const unsubscribe = () => {
    if (!window.confirm(`'${shop.shopName}' 구독을 취소할까요?`)) return;
    setError(null);
    startTransition(async () => {
      const done = await unsubscribeShopAction(shop.shopUuid);
      if (!done.ok) setError(done.message);
    });
  };

  const reserve = () => {
    if (!live) return;
    setError(null);
    startTransition(async () => {
      const done = await toggleLiveReservationAction(live.liveId, !reserved);
      if (!done.ok) setError(done.message);
      else setReserved(done.data);
    });
  };

  const day = live ? relativeDayLabel(live.scheduledStartAt, now) : "";
  const time = live ? formatHourMinute(live.scheduledStartAt) : "";

  return (
    <article className="rounded-2xl bg-white px-5 py-6 shadow-[0_6px_24px_-20px_rgba(19,56,38,0.45)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <ShopLogo shop={shop} size={44} />
          <div>
            <h3 className="flex items-center gap-1 text-lg text-neutral">
              {shop.shopName}
              {shop.verified && (
                <span className="text-secondary" title="인증 쇼핑몰">
                  <MypageIcon name="verified" size={16} />
                </span>
              )}
            </h3>
            <p className="text-xs text-neutral-700">{shop.categoryLabel}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={unsubscribe}
          disabled={pending}
          title="누르면 구독을 취소해요"
          className="group rounded-full bg-accent-soft px-3 py-1 text-[11px] text-secondary hover:bg-[#fde8e8] hover:text-danger disabled:opacity-50"
        >
          <span className="group-hover:hidden">구독중</span>
          <span className="hidden group-hover:inline">구독 취소</span>
        </button>
      </div>

      {live && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface px-4 py-3.5">
          <div className="min-w-0">
            <p className="text-[11px] text-neutral-700">다음 라이브 방송</p>
            <p className="mt-1 truncate text-sm text-neutral">{live.title}</p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            {live.status === "LIVE" ? (
              <>
                <span className="font-mono text-xs text-danger">{time} ON-AIR~</span>
                <Link
                  href={`/lives/${encodeURIComponent(live.liveId)}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-danger px-3.5 py-2 text-xs font-medium text-white hover:opacity-90"
                >
                  <MypageIcon name="playCircle" size={14} />
                  라이브 바로 입장
                </Link>
              </>
            ) : (
              <>
                <span className="font-mono text-xs text-neutral">
                  <span className={day === "오늘" ? "text-danger" : undefined}>{day}</span> {time}
                  {!reserved && " ON-AIR"}
                </span>
                <button
                  type="button"
                  onClick={reserve}
                  disabled={pending}
                  className={cn(
                    "rounded-lg px-3.5 py-2 text-xs font-medium disabled:opacity-50",
                    reserved
                      ? "bg-accent-soft text-secondary"
                      : "bg-primary text-white hover:bg-primary-800"
                  )}
                >
                  {reserved ? "라이브 예약 중" : "라이브 예약"}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {!compact && shop.recentProducts.length > 0 && (
        <>
          <p className="mt-5 text-xs font-semibold text-neutral">최신 등록 상품</p>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2 xl:grid-cols-4 [&>li]:bg-surface">
            {shop.recentProducts.slice(0, 4).map((product) => (
              <ShopProductTile key={product.productId} product={product} />
            ))}
          </ul>
        </>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}

      <Link
        href={`/shops/${encodeURIComponent(shop.shopUuid)}`}
        className="mt-4 flex items-center justify-center rounded-lg bg-surface py-2.5 text-sm text-neutral hover:bg-tertiary"
      >
        스토어 홈
      </Link>
    </article>
  );
}
