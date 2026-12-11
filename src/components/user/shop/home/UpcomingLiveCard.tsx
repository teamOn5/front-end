"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useTransition } from "react";

import { toggleReservationAction } from "@/actions/live/liveActions";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { MediaImage } from "@/components/shared/media/MediaImage";
import { Icon } from "@/components/shared/ui/Icon";
import { useNow } from "@/components/user/live/useNow";
import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/count";
import { formatWon } from "@/lib/money";
import { shopLoginHref } from "@/lib/shop/shopRoutes";
import type { ShopLive } from "@/service/live/shop";

type UpcomingLiveCardProps = {
  live: ShopLive;
  loggedIn: boolean;
  /** 구독 중이면 디자인의 "구독 후" 모양 (대표 상품 + 알림 완료), 아니면 카운트다운 + 혜택 */
  subscribed: boolean;
};

function onAirLabel(iso: string, now: number) {
  const start = new Date(iso);
  const today = new Date(now);
  const sameDay = start.toDateString() === today.toDateString();
  const time = start.toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  if (sameDay) return `오늘 ${time} ON AIR`;
  return `${start.getMonth() + 1}/${start.getDate()} ${time} ON AIR`;
}

function remaining(iso: string, now: number) {
  const diff = Math.max(0, Date.parse(iso) - now);
  const total = Math.floor(diff / 1000);
  return {
    hours: Math.floor(total / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

const pad = (value: number) => String(value).padStart(2, "0");

/** 진행 예정 라이브 큰 카드 (왼쪽 사진, 오른쪽 설명) */
export function UpcomingLiveCard({ live, loggedIn, subscribed }: UpcomingLiveCardProps) {
  const now = useNow();
  const left = remaining(live.scheduledStartAt, now);

  return (
    <article className="grid overflow-hidden rounded-2xl border border-line-soft bg-white shadow-sm lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div
        className={cn(
          "relative aspect-[16/10] lg:aspect-auto lg:min-h-80",
          subscribed && "m-3 overflow-hidden rounded-xl sm:m-4 lg:mr-0"
        )}
      >
        <MediaImage
          src={live.thumbnailUrl}
          alt={`${live.title} 대표 이미지`}
          sizes="(min-width: 1024px) 50vw, 100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/10" />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span
            className="inline-flex items-center gap-1.5 rounded-full bg-primary/90 px-2.5 py-1 font-mono text-[10px] font-bold text-white"
            suppressHydrationWarning
          >
            <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
            {onAirLabel(live.scheduledStartAt, now)}
          </span>
          {!subscribed && (
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-neutral">
              {live.tag}
            </span>
          )}
        </div>

        {subscribed && live.reservationCount === null ? null : subscribed ? (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[10px] font-semibold text-neutral">
            <DashboardIcon name="users" size={12} />
            사전 알림 등록 {formatCount(live.reservationCount ?? 0)}명
          </span>
        ) : (
          <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-xl bg-white/95 px-4 py-2.5 sm:inset-x-4 sm:bottom-4">
            <span className="flex items-center gap-1.5 font-display text-[9px] font-bold tracking-[0.1em] text-neutral-500">
              <DashboardIcon name="clock" size={13} />
              LIVE STARTS IN
            </span>
            <span
              className="font-mono text-sm font-bold text-neutral sm:text-base"
              suppressHydrationWarning
            >
              {pad(left.hours)}{" "}
              <span className="text-[10px] font-medium text-neutral-500">시간</span>{" "}
              {pad(left.minutes)}{" "}
              <span className="text-[10px] font-medium text-neutral-500">분</span>{" "}
              {pad(left.seconds)}{" "}
              <span className="text-[10px] font-medium text-neutral-500">초</span>
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-col p-5 sm:p-6 lg:p-8">
        <p className="text-[10px] font-semibold tracking-wide text-secondary">
          {subscribed ? (
            <span className="rounded bg-surface px-1.5 py-0.5">{live.tag} · 독점 라이브 특가</span>
          ) : (
            live.eyebrow
          )}
        </p>
        <h3 className="mt-2 text-xl font-bold leading-snug tracking-tight text-neutral sm:text-2xl">
          {live.title}
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-neutral-500">{live.description}</p>

        {subscribed && live.heroProduct ? (
          <Link
            href={`/products/${live.heroProduct.productId}`}
            className="mt-5 flex items-center gap-3 rounded-xl bg-surface p-3 transition-colors hover:bg-tertiary"
          >
            <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-white">
              <MediaImage src={live.heroProduct.imageUrl} alt="" sizes="56px" />
            </span>
            <span className="min-w-0">
              <span className="block font-display text-[9px] font-bold tracking-[0.1em] text-secondary">
                {live.heroProduct.label}
              </span>
              <span className="block truncate text-xs font-semibold text-neutral">
                {live.heroProduct.name}
              </span>
              <span className="mt-0.5 flex items-baseline gap-1.5 font-mono text-sm font-bold text-neutral">
                {formatWon(live.heroProduct.price)}
                {live.heroProduct.originalPrice && (
                  <s className="text-[10px] font-medium text-neutral-400">
                    {formatWon(live.heroProduct.originalPrice)}
                  </s>
                )}
              </span>
            </span>
          </Link>
        ) : (
          <ul className="mt-5 flex flex-col gap-2">
            {live.benefits.map((benefit) => (
              <li
                key={benefit.title}
                className="flex items-start gap-2.5 rounded-xl bg-surface px-3.5 py-3"
              >
                <span className="mt-0.5 text-secondary">
                  <DashboardIcon name="ticket" size={14} />
                </span>
                <span>
                  <span className="block text-xs font-semibold text-neutral">{benefit.title}</span>
                  <span className="block text-[10px] text-neutral-500">{benefit.description}</span>
                </span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto pt-6">
          <LiveAlarmButton
            liveId={live.liveId}
            title={live.title}
            loggedIn={loggedIn}
            wide={!subscribed}
          />
          {!subscribed && (
            <p className="mt-2 text-center text-[10px] text-neutral-400">
              알림 신청 시 방송 10분 전 앱 푸시 알림으로 안내됩니다.
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

/** LIVE-27/28 방송 알림 신청·취소. 비회원은 로그인 화면으로 */
function LiveAlarmButton({
  liveId,
  title,
  loggedIn,
  wide,
}: {
  liveId: string;
  title: string;
  loggedIn: boolean;
  wide: boolean;
}) {
  const pathname = usePathname();
  const [reserved, setReserved] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const base =
    "inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold transition-colors disabled:opacity-60";

  if (!loggedIn) {
    return (
      <Link
        href={shopLoginHref(pathname)}
        className={cn(base, "bg-primary text-white hover:bg-primary-800")}
      >
        <Icon name="bell" size={14} />
        로그인하고 방송 알림 신청
      </Link>
    );
  }

  function toggle() {
    setError(null);
    startTransition(async () => {
      const result = await toggleReservationAction(liveId, !reserved);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setReserved(result.data.isReserved);
    });
  }

  return (
    <div>
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-pressed={reserved}
        className={cn(
          base,
          reserved
            ? "bg-tertiary text-primary hover:bg-secondary-100"
            : wide
              ? "bg-primary text-white hover:bg-primary-800"
              : "bg-tertiary text-primary hover:bg-secondary-100"
        )}
      >
        <Icon name={reserved ? "check" : "bell"} size={14} />
        {reserved ? "방송 알림 신청 완료 (방송 10분 전 PUSH)" : "방송 시작 알림 신청"}
        <span className="sr-only">: {title}</span>
      </button>
      {error && (
        <p role="alert" className="mt-1.5 text-center text-[11px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
