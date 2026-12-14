"use client";

import { useState, useTransition } from "react";

import { MediaImage } from "@/components/shared/media/MediaImage";
import { useSubscribeButton } from "@/components/user/shop/common/useSubscribeButton";
import { cn } from "@/lib/cn";
import { clock, compactCount, isWaiting, LIVE_CATEGORY_LABEL } from "@/lib/live/liveRules";
import type { LiveDetailBody } from "@/service/live/detail/liveDetailPort";

import { toggleReservationAction } from "@/actions/live/liveActions";

import { LiveIcon } from "../LiveIcon";

/** 영상 아래 카드: 제목 · 시간 · 쇼핑몰 · 쇼호스트 · 설명 · 해시태그 */
export function LiveInfoCard({
  detail,
  peakViewers,
}: {
  detail: LiveDetailBody;
  peakViewers: number | null;
}) {
  const ended = detail.status === "TERMINATED";
  const hasDeal = detail.products.some((product) => product.discountRate > 0);

  return (
    <article className="rounded-3xl bg-white p-5 shadow-[0_12px_32px_-24px_rgba(19,56,38,0.35)] sm:p-6">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl leading-tight font-bold tracking-tight text-primary sm:text-[30px]">
            {detail.title}
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-700 sm:text-[13px]">
            <span className="inline-flex items-center gap-1">
              <LiveIcon name="clock" size={14} className="text-secondary" />
              송출 시작{" "}
              <span className="font-mono">
                {clock(detail.startedAt ?? detail.scheduledStartAt)}
              </span>
            </span>
            <span aria-hidden="true" className="text-neutral-300">
              •
            </span>
            <span>
              예정 종료 <span className="font-mono">{clock(detail.scheduledEndAt)}</span>
              {ended && detail.endedAt ? (
                <span className="font-mono"> (실제 종료 {clock(detail.endedAt)})</span>
              ) : null}
            </span>
            {ended && peakViewers ? (
              <>
                <span aria-hidden="true" className="text-neutral-300">
                  •
                </span>
                <span className="text-secondary">시청 수 {compactCount(peakViewers)}</span>
              </>
            ) : null}
            {!ended && hasDeal ? (
              <>
                <span aria-hidden="true" className="text-neutral-300">
                  •
                </span>
                <span className="text-secondary">라이브 특가 혜택 적용 중</span>
              </>
            ) : null}
          </p>
        </div>
        {isWaiting(detail.status) ? (
          <ReserveButton liveId={detail.liveId} initial={detail.isReserved} />
        ) : null}
      </div>

      {detail.shop ? <ShopRow detail={detail} /> : null}

      {detail.hosts.length > 0 ? (
        <section className="mt-6" aria-labelledby="live-hosts">
          <div className="flex items-center justify-between">
            <h2 id="live-hosts" className="text-sm font-semibold text-neutral">
              출연 호스트
              <span className="ml-2 rounded-full bg-accent-soft px-2 py-0.5 font-mono text-[11px] text-secondary">
                {detail.hosts.length}명
              </span>
            </h2>
            <span className="font-mono text-[11px] text-neutral-500">
              {detail.hosts.length}/5명
            </span>
          </div>
          <ul className="mt-3 flex gap-4 overflow-x-auto pb-1">
            {detail.hosts.map((host, index) => (
              <li
                key={`${host.nickname}-${index}`}
                className="flex w-16 shrink-0 flex-col items-center gap-1.5 sm:w-20"
              >
                <span
                  className={cn(
                    "relative size-14 overflow-hidden rounded-full bg-surface sm:size-16",
                    index === 0 && "ring-2 ring-secondary ring-offset-2"
                  )}
                >
                  <MediaImage src={host.profileImageUrl} alt={host.nickname} sizes="64px" />
                </span>
                <span className="w-full truncate text-center text-xs text-neutral-700">
                  {host.nickname}
                  {index === 0 ? <span className="text-neutral-400"> (메인)</span> : null}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {detail.description ? (
        <p className="mt-5 rounded-2xl bg-surface/70 px-4 py-4 text-sm leading-7 text-neutral-700 sm:px-5">
          {detail.description}
        </p>
      ) : null}

      {detail.hashtags.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {detail.hashtags.map((tag) => (
            <li
              key={tag}
              className="rounded-full bg-accent-soft/70 px-3 py-1.5 text-xs font-medium text-secondary"
            >
              #{tag.replace(/^#+/, "")}
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}

function ShopRow({ detail }: { detail: LiveDetailBody }) {
  const shop = detail.shop;
  if (!shop) return null;
  return <ShopSubscribeRow key={shop.shopId} shop={shop} category={detail.category} />;
}

function ShopSubscribeRow({
  shop,
  category,
}: {
  shop: NonNullable<LiveDetailBody["shop"]>;
  category: LiveDetailBody["category"];
}) {
  // live-service 의 shopId 는 shop-service 의 shopUuid 와 같은 값이다
  const { subscribed, pending, toggle, dialogs } = useSubscribeButton(shop.shopId, shop.name);
  const initials =
    shop.name
      .replace(/[^A-Za-z가-힣]/g, "")
      .slice(0, 2)
      .toUpperCase() || "LP";
  return (
    <div className="mt-5 flex items-center gap-3 rounded-2xl bg-surface/70 px-4 py-3 sm:px-5">
      <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-white text-sm font-bold text-primary">
        {shop.logoUrl ? (
          <MediaImage src={shop.logoUrl} alt={`${shop.name} 로고`} sizes="48px" />
        ) : (
          initials
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 text-base font-bold text-neutral sm:text-lg">
          <span className="truncate">{shop.name}</span>
          <LiveIcon name="badgeCheck" size={18} className="shrink-0 text-secondary" />
        </p>
        <p className="truncate text-xs text-neutral-500">{LIVE_CATEGORY_LABEL[category]}</p>
      </div>
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-pressed={subscribed}
        className={cn(
          "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-sm font-medium transition-colors disabled:opacity-60",
          subscribed
            ? "bg-white text-secondary ring-1 ring-secondary/40"
            : "bg-primary text-white hover:bg-primary-800"
        )}
      >
        <LiveIcon name={subscribed ? "check" : "plus"} size={15} />
        <span className="hidden sm:inline">{subscribed ? "구독 중" : "스토어 구독"}</span>
        <span className="sm:hidden">{subscribed ? "구독 중" : "구독"}</span>
      </button>
      {dialogs}
    </div>
  );
}

/** 방송 대기 라이브 알림 예약 (LIVE-27) / 취소 (LIVE-28) */
function ReserveButton({ liveId, initial }: { liveId: string; initial: boolean }) {
  const [reserved, setReserved] = useState(initial);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const toggle = () =>
    startTransition(async () => {
      const result = await toggleReservationAction(liveId, !reserved);
      if (!result.ok) {
        setMessage(result.message);
        return;
      }
      setReserved(result.data.isReserved);
      setMessage(
        result.data.isReserved ? "방송이 시작되면 알려 드릴게요." : "알림 예약을 취소했어요."
      );
    });
  return (
    <div className="flex shrink-0 flex-col items-end gap-1">
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-pressed={reserved}
        className={cn(
          "inline-flex h-11 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors disabled:opacity-60",
          reserved ? "bg-primary text-white" : "bg-surface text-neutral hover:bg-tertiary"
        )}
      >
        <LiveIcon name={reserved ? "check" : "bookmark"} size={15} />
        {reserved ? "예약 완료" : "알림 예약"}
      </button>
      <p role="status" className="max-w-40 text-right text-[11px] text-secondary">
        {message}
      </p>
    </div>
  );
}
