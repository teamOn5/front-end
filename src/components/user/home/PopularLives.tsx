"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { MediaImage } from "@/components/shared/media/MediaImage";
import { Icon } from "@/components/shared/ui/Icon";
import { formatCount } from "@/lib/count";
import type { PopularLive } from "@/service/live/livePort";

/** 메인 카드가 바뀌는 간격 */
const ROTATE_MS = 3000;

/**
 * 인기 실시간 라이브
 * ┌──────── 메인 (큰 카드) ────────┐ ┌ 목록 (4개, 순위 순 고정) ┐
 * │ 3초마다 다음 라이브로 바뀐다      │ │ 지금 메인인 카드만 표시   │
 * └────────────────────────────────┘ └──────────────────────────┘
 * - 자동으로만 바뀐다 (클릭으로 바꾸지 않음). 라이브 입장 버튼은 그대로 이동.
 * - 바뀔 때 깜빡이지 않게: 메인 카드 4장을 겹쳐 두고 투명도만 천천히 바꾼다 (사진을 새로 불러오지 않음).
 *   목록은 순서가 그대로이고, 지금 메인인 카드의 테두리 색만 바뀐다.
 * - 키보드로 안에 들어오면 멈춘다 (버튼이 바뀌지 않게). "동작 줄이기" 설정이면 자동으로 넘기지 않는다.
 *
 * 반응형
 * - xl(1280px) 이상: 왼쪽 메인 + 오른쪽 목록 4줄. 목록은 메인 높이에 맞춰 4등분하고 사진이 카드 높이를 꽉 채운다.
 *   (xl 에서는 칸이 낮아 설명 줄을 숨기고, 2xl 부터 한 줄 보인다)
 * - md~xl 미만: 메인 아래 목록 2열 / 모바일: 메인 아래 목록 1열
 */
export function PopularLives({ lives }: { lives: PopularLive[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || lives.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % lives.length);
    }, ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [paused, lives.length]);

  if (lives.length === 0) {
    return (
      <p className="rounded-2xl border border-line-soft bg-white px-5 py-10 text-center text-sm text-neutral-500">
        지금 방송 중인 라이브가 없어요.
      </p>
    );
  }

  return (
    <div
      className="grid gap-4 xl:grid-cols-[minmax(0,1.42fr)_minmax(0,1fr)]"
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
      }}
    >
      {/* 메인: 같은 칸에 겹쳐 두고 지금 것만 보이게 */}
      <div className="grid">
        {lives.map((live, index) => {
          const active = index === activeIndex;
          return (
            <FeatureLiveCard key={live.liveId} live={live} active={active} preload={index === 0} />
          );
        })}
      </div>

      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-1 xl:grid-rows-4">
        {lives.map((live, index) => (
          <li key={live.liveId} className="min-h-0">
            <LiveListCard live={live} active={index === activeIndex} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function FeatureLiveCard({
  live,
  active,
  preload,
}: {
  live: PopularLive;
  active: boolean;
  preload: boolean;
}) {
  return (
    <article
      aria-hidden={!active}
      inert={!active}
      className={`col-start-1 row-start-1 flex flex-col overflow-hidden rounded-2xl border border-line-soft bg-white shadow-[0_8px_30px_-18px_rgba(19,56,38,0.35)] transition-opacity duration-500 ease-in-out motion-reduce:transition-none ${active ? "z-10 opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <div className="relative aspect-[16/10] bg-surface">
        <MediaImage
          src={live.thumbnailUrl}
          alt={`${live.shopName} 라이브 방송 화면`}
          sizes="(min-width: 1280px) 60vw, 100vw"
          priority={preload}
        />
        <div
          className="absolute inset-0 bg-linear-to-t from-black/75 via-black/10 to-black/20"
          aria-hidden="true"
        />

        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 sm:top-4 sm:left-4">
          <LivePill />
          <span className="rounded-full bg-owner px-2.5 py-1 text-[10px] font-bold text-primary-deep sm:text-[11px]">
            실시간 랭킹 {live.rank}위
          </span>
        </div>
        <ViewerPill
          count={live.viewerCount}
          className="absolute top-3 right-3 sm:top-4 sm:right-4"
          suffix="명"
        />

        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
          <p className="font-display text-[10px] font-bold tracking-[0.1em] text-owner sm:text-[11px]">
            {live.shopName}
          </p>
          <h3 className="mt-1 text-lg font-bold text-white sm:text-2xl">{live.title}</h3>
        </div>
      </div>

      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-0.5 text-[11px] text-neutral-700">
              <Icon name="bag" size={12} />
              방송 상품 {live.productCount}개
            </span>
            <span className="text-[11px] font-bold text-secondary sm:text-xs">{live.benefit}</span>
          </div>
          <p className="mt-2 truncate text-[13px] text-neutral-500 sm:text-sm">
            {live.description}
          </p>
        </div>
        <Link
          href={`/lives/${live.liveId}`}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-primary px-5 text-sm font-bold text-white transition-colors hover:bg-primary-800"
        >
          라이브 입장
          <Icon name="arrowRight" size={16} />
          <span className="sr-only">: {live.title}</span>
        </Link>
      </div>
    </article>
  );
}

/** 목록 카드: [사진 | 쇼핑몰·제목·설명 / 상품 수 · 입장] */
function LiveListCard({ live, active }: { live: PopularLive; active: boolean }) {
  return (
    <article
      className={`flex h-full gap-3 overflow-hidden rounded-2xl border p-2 shadow-[0_6px_24px_-18px_rgba(19,56,38,0.35)] transition-[border-color,box-shadow,background-color] duration-500 ease-in-out motion-reduce:transition-none sm:gap-4 ${active ? "border-secondary bg-secondary-100/40 ring-1 ring-secondary" : "border-line-soft bg-white"}`}
    >
      <div className="relative aspect-square w-24 shrink-0 self-start overflow-hidden rounded-xl bg-surface sm:w-28 xl:aspect-auto xl:w-[38%] xl:max-w-40 xl:self-stretch 2xl:max-w-none">
        <MediaImage src={live.thumbnailUrl} alt="" sizes="(min-width: 1280px) 320px, 240px" />
        <span className="absolute top-1.5 left-1.5 rounded bg-primary-deep/85 px-1.5 py-0.5 font-display text-[9px] font-bold text-white">
          LIVE
        </span>
        <span className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-0.5 font-mono text-[10px] font-semibold text-white drop-shadow">
          <Icon name="eye" size={11} />
          {formatCount(live.viewerCount)}
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-1.5 py-0.5">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="truncate font-display text-[10px] font-bold tracking-[0.08em] text-secondary sm:text-[11px]">
              {live.shopName}
            </p>
            {live.tag ? (
              <span className="shrink-0 rounded bg-tertiary px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                {live.tag}
              </span>
            ) : null}
          </div>
          <h3 className="mt-0.5 truncate text-[15px] font-bold text-neutral sm:text-base 2xl:text-lg">
            {live.title}
          </h3>
          <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-neutral-500 xl:hidden 2xl:line-clamp-1">
            {live.description}
          </p>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] text-neutral-400">방송 상품 {live.productCount}개</span>
          <Link
            href={`/lives/${live.liveId}`}
            className="inline-flex h-6.5 shrink-0 items-center gap-1 rounded-md border border-secondary-300 bg-tertiary/60 px-2.5 text-[11px] font-semibold text-primary transition-colors hover:bg-tertiary"
          >
            라이브 입장
            <Icon name="arrowRight" size={12} />
            <span className="sr-only">: {live.title}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

function LivePill() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-deep/85 px-2.5 py-1 font-display text-[10px] font-bold tracking-wide text-white sm:text-[11px]">
      <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
      LIVE
    </span>
  );
}

function ViewerPill({
  count,
  suffix,
  className,
}: {
  count: number;
  suffix: string;
  className: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1 font-mono text-[10px] font-semibold text-white backdrop-blur-sm sm:text-[11px] ${className}`}
    >
      <Icon name="eye" size={12} />
      <span className="sr-only">시청자</span>
      {formatCount(count)}
      {suffix}
    </span>
  );
}
