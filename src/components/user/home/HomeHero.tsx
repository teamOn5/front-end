import Link from "next/link";

import { MediaImage } from "@/components/shared/media/MediaImage";
import { Icon } from "@/components/shared/ui/Icon";
import { formatCompactK } from "@/lib/count";
import type { PopularLive } from "@/service/live/livePort";

/**
 * 홈 맨 위 큰 배너
 * 왼쪽: 배지 · "실시간 라이브 상품 구매는 LIVE PICK에서!" · 버튼 2개 · 혜택 2줄
 * 오른쪽: 기울어진 방송 사진 (ON AIR · 시청자 수) + 흰 카드 (지금 1위 라이브 입장)
 *
 * 반응형: 배너가 첫 화면을 다 덮지 않게 화면이 작을수록 줄인다.
 * - 모바일(sm 미만): 오른쪽 라이브 영역 없이 글과 버튼(두 칸)만
 * - sm: 글 아래에 납작한 사진 / md ~ lg: 글과 사진을 좌우로
 * - xl(1280px) 이상: 원래 큰 배너
 */
export function HomeHero({ featured }: { featured: PopularLive | undefined }) {
  return (
    <section
      aria-labelledby="home-hero-title"
      className="relative overflow-hidden rounded-[24px] bg-[radial-gradient(120%_120%_at_0%_0%,#235a40_0%,#133826_45%,#0b2418_100%)] px-5 py-6 text-white shadow-[0_24px_60px_-28px_rgba(19,56,38,0.7)] sm:px-8 sm:py-8 md:rounded-[28px] xl:px-12 xl:py-14 3xl:px-16 3xl:py-16"
    >
      {/* 오른쪽 위 은은한 빛 */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-secondary/25 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative grid items-center gap-4 sm:gap-6 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] xl:gap-10">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-owner px-2.5 py-1 font-display text-[10px] font-bold tracking-wide text-primary-deep sm:text-[11px]">
              <span className="size-1.5 rounded-full bg-primary-deep" aria-hidden="true" />
              LIVE COMMERCE
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-2.5 py-1 font-display text-[10px] font-semibold tracking-wide text-white/80 sm:text-[11px]">
              <Icon name="badgeCheck" size={12} />
              LIVE PICK OFFICIAL
            </span>
          </div>

          <h1
            id="home-hero-title"
            className="mt-4 text-[24px] leading-[1.3] font-extrabold tracking-[-0.03em] break-keep sm:text-[30px] lg:text-[28px] xl:mt-8 xl:text-[38px] 2xl:text-[50px] 3xl:text-[60px]"
          >
            실시간 라이브 상품 구매는
            <br />
            <span className="font-display text-owner">LIVE PICK</span>에서!
          </h1>

          <p className="mt-2 text-[13px] leading-relaxed text-white/60 sm:mt-3 sm:text-sm xl:mt-5 xl:text-[15px] 3xl:text-base">
            트렌디한 인기 쇼핑몰 단독 입점 & 실시간 소통으로 만나는 라이브 커머스
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:gap-3 md:grid lg:grid xl:mt-8 xl:flex">
            <Link
              href="/lives"
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl whitespace-nowrap bg-owner px-2 text-[13px] font-bold text-primary-deep sm:px-5 md:px-2 xl:h-12 xl:px-5 xl:gap-2 xl:text-sm shadow-[0_8px_24px_-8px_rgba(161,244,200,0.6)] transition hover:brightness-105"
            >
              <Icon name="broadcast" size={18} className="hidden shrink-0 xl:block" />
              인기 라이브 보러가기
            </Link>
            <Link
              href="/search?tab=shops"
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl whitespace-nowrap border border-white/25 bg-white/5 px-2 text-[13px] font-semibold sm:px-5 md:px-2 xl:h-12 xl:px-5 xl:gap-2 xl:text-sm text-white transition hover:bg-white/10"
            >
              신규 입점 숍 모아보기
              <Icon name="store" size={18} className="hidden shrink-0 xl:block" />
            </Link>
          </div>

          <ul className="mt-5 hidden flex-wrap gap-x-6 gap-y-2 border-t border-white/10 pt-4 text-[11px] text-white/55 sm:flex sm:text-xs xl:mt-10 xl:pt-5">
            <li className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-owner" aria-hidden="true" />
              단독 특가 최대 30% OFF
            </li>
            <li className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-owner" aria-hidden="true" />
              실시간 스트리밍 24h Non-stop
            </li>
          </ul>
        </div>

        {featured && <HeroVisual live={featured} />}
      </div>
    </section>
  );
}

function HeroVisual({ live }: { live: PopularLive }) {
  return (
    <div className="relative mx-auto hidden w-full max-w-md sm:block sm:pb-8 md:max-w-none xl:max-w-none xl:pb-6 xl:pl-6">
      <div className="relative aspect-[16/9] rotate-[2deg] md:aspect-[4/3] overflow-hidden rounded-2xl border-[5px] border-white/10 bg-primary-deep shadow-2xl">
        <MediaImage
          src={live.thumbnailUrl}
          alt={`${live.shopName} 라이브 방송 화면`}
          sizes="(min-width: 1280px) 40vw, (min-width: 640px) 600px, 100vw"
          priority
        />
        <div
          className="absolute inset-0 bg-linear-to-t from-black/30 to-transparent"
          aria-hidden="true"
        />
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-deep/85 px-2.5 py-1 font-display text-[10px] font-bold tracking-wide text-white">
            <span className="size-1.5 animate-pulse rounded-full bg-accent" aria-hidden="true" />
            ON AIR
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-1 font-mono text-[10px] font-semibold text-white backdrop-blur-sm">
            <Icon name="eye" size={12} />
            <span className="sr-only">시청자</span>
            {formatCompactK(live.viewerCount)}
          </span>
        </div>
        <span
          className="absolute right-4 bottom-4 grid size-11 place-items-center rounded-full bg-owner text-primary-deep shadow-lg"
          aria-hidden="true"
        >
          <Icon name="play" size={18} fill="currentColor" />
        </span>
      </div>

      {/* 흰 카드: 지금 1위 라이브 */}
      <div className="absolute bottom-0 -left-4 flex w-[80%] items-center gap-3 rounded-2xl bg-white p-3 text-neutral shadow-[0_16px_40px_-12px_rgba(0,0,0,0.45)] md:left-0 md:w-[92%] xl:w-[80%]">
        <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-surface">
          <MediaImage src={live.thumbnailUrl} alt="" sizes="120px" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[10px] font-bold tracking-wide text-secondary">
            LIVE SHOWROOM
          </p>
          <p className="truncate text-sm font-bold">{live.title}</p>
        </div>
        <Link
          href={`/lives/${live.liveId}`}
          className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-primary px-3 text-[11px] font-bold text-white transition hover:bg-primary-800"
        >
          입장
          <Icon name="arrowRight" size={12} />
          <span className="sr-only">: {live.title}</span>
        </Link>
      </div>
    </div>
  );
}
