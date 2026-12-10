"use client";

import Link from "next/link";
import { useState, useTransition } from "react";

import { toggleLiveReservationAction, unsubscribeShopAction } from "@/actions/user/mypageActions";
import { MypageIcon } from "@/components/user/mypage/common/MypageIcon";
import { MypageImage } from "@/components/user/mypage/common/MypageImage";
import { MypageCard, MypageEmpty } from "@/components/user/mypage/common/mypageUi";
import { mypageRoutes } from "@/config/user/mypageNavigation";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/money";
import { formatDot } from "@/lib/user/mypageFormat";
import type { SubscribedShop } from "@/service/shop/mySubscription/mySubscriptionPort";

export function ShopLogo({ shop, size = 52 }: { shop: SubscribedShop; size?: number }) {
  return (
    <span
      className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary font-display font-bold text-white"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {shop.logoUrl ? (
        <MypageImage src={shop.logoUrl} alt="" fill sizes={`${size}px`} className="object-cover" />
      ) : (
        shop.initials.slice(0, 2)
      )}
    </span>
  );
}

/** 오버핏 울 블레이저 자켓 / 189,000원 / 3000원 할인 */
export function ShopProductTile({
  product,
}: {
  product: SubscribedShop["recentProducts"][number];
}) {
  return (
    <li className="flex items-center gap-3 rounded-lg bg-white p-2">
      <span className="relative size-14 shrink-0 overflow-hidden rounded-md bg-surface">
        {product.thumbnailUrl && (
          <MypageImage
            src={product.thumbnailUrl}
            alt=""
            fill
            sizes="56px"
            className="object-cover"
          />
        )}
      </span>
      <span className="min-w-0 text-xs">
        <span className="block truncate text-neutral">{product.name}</span>
        <span className="block font-mono font-semibold text-neutral">
          {formatPrice(product.price)}
        </span>
        {product.badge && (
          <span
            className={cn(
              "block text-[11px]",
              product.badgeTone === "danger" ? "font-semibold text-danger" : "text-neutral-500"
            )}
          >
            {product.badge}
          </span>
        )}
      </span>
    </li>
  );
}

/** 마이페이지 홈 피드에 보여 줄 최대 쇼핑몰 수 (나머지는 구독 관리에서 본다) */
const FEED_LIMIT = 10;

/** 대시보드: 구독 쇼핑몰 내역 & 피드 (전체보기 = 구독 관리로 이동 / ON AIR만 보기 = 켜고 끄기) */
export function SubscriptionFeed({ shops }: { shops: SubscribedShop[] }) {
  const [onAirOnly, setOnAirOnly] = useState(false);
  const [reserved, setReserved] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const visible = (
    onAirOnly ? shops.filter((shop) => shop.nextLive?.status === "LIVE") : shops
  ).slice(0, FEED_LIMIT);

  const unsubscribe = (shop: SubscribedShop) => {
    if (!window.confirm(`'${shop.shopName}' 구독을 취소할까요?`)) return;
    setError(null);
    startTransition(async () => {
      const done = await unsubscribeShopAction(shop.shopUuid);
      if (!done.ok) setError(done.message);
    });
  };

  const reserve = (liveId: string, next: boolean) => {
    setError(null);
    startTransition(async () => {
      const done = await toggleLiveReservationAction(liveId, next);
      if (!done.ok) setError(done.message);
      else setReserved((prev) => ({ ...prev, [liveId]: done.data }));
    });
  };

  return (
    <MypageCard className="px-5 py-7 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg text-neutral">구독 쇼핑몰 내역 &amp; 피드</h2>
            <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] text-neutral-700">
              총 {shops.length}개
            </span>
          </div>
          <p className="mt-1 text-xs text-neutral-500">
            라이브 방송 알림 및 스토어별 최신 업데이트 피드를 확인합니다.
          </p>
        </div>
        <div className="flex gap-2 text-xs">
          <Link
            href={mypageRoutes.subscriptions}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-white hover:bg-primary-800"
          >
            <MypageIcon name="filter" size={13} />
            전체보기
          </Link>
          <button
            type="button"
            onClick={() => setOnAirOnly((prev) => !prev)}
            aria-pressed={onAirOnly}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5",
              onAirOnly ? "bg-primary text-white" : "bg-surface text-neutral-700"
            )}
          >
            <span
              className={cn("size-1.5 rounded-full", onAirOnly ? "bg-accent" : "bg-secondary")}
            />
            ON AIR만 보기
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-col gap-4">
        {visible.length === 0 && <MypageEmpty>지금 방송 중인 구독 쇼핑몰이 없어요.</MypageEmpty>}
        {visible.map((shop) => {
          const live = shop.nextLive;
          const onAir = live?.status === "LIVE";
          const isReserved = live ? (reserved[live.liveId] ?? live.reserved) : false;
          return (
            <article key={shop.shopUuid} className="rounded-xl bg-surface px-5 py-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-4">
                  <ShopLogo shop={shop} size={48} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg text-neutral">
                        {shop.shopName}
                        {shop.shopNameEn && ` (${shop.shopNameEn})`}
                      </h3>
                      {onAir && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-white">
                          <span className="size-1.5 rounded-full bg-accent" />새 라이브 ON AIR
                        </span>
                      )}
                      {!onAir && (
                        <span className="rounded bg-white px-2 py-0.5 text-[10px] text-neutral-700">
                          {shop.categoryLabel}
                        </span>
                      )}
                    </div>
                    {onAir && (
                      <span className="mt-1 inline-block rounded bg-white px-2 py-0.5 text-[10px] text-neutral-700">
                        {shop.categoryLabel}
                      </span>
                    )}
                    <p className="mt-1 text-xs text-neutral-700">
                      구독일: <span className="font-mono">{formatDot(shop.subscribedAt)}</span>
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 text-xs">
                  {live && onAir && (
                    <Link
                      href={`/lives/${encodeURIComponent(live.liveId)}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 font-medium text-white hover:bg-primary-800"
                    >
                      <MypageIcon name="liveTv" size={14} />
                      라이브 입장
                    </Link>
                  )}
                  {live && !onAir && (
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => reserve(live.liveId, !isReserved)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-neutral hover:text-primary disabled:opacity-50"
                    >
                      <MypageIcon name="bellRing" size={14} />
                      {isReserved ? "방송 알림 예약중" : "방송 알림 예약"}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => unsubscribe(shop)}
                    className="rounded-lg bg-white px-4 py-2 text-neutral-700 hover:text-danger disabled:opacity-50"
                  >
                    구독 취소
                  </button>
                </div>
              </div>
              {shop.recentProducts.length > 0 && (
                <>
                  <p className="mt-4 text-xs font-semibold text-neutral">최신 등록</p>
                  <ul className="mt-2 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                    {shop.recentProducts.slice(0, 4).map((product) => (
                      <ShopProductTile key={product.productId} product={product} />
                    ))}
                  </ul>
                </>
              )}
            </article>
          );
        })}
      </div>
    </MypageCard>
  );
}
