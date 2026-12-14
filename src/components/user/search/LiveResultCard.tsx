import Link from "next/link";

import { MediaImage } from "@/components/shared/media/MediaImage";
import { Icon } from "@/components/shared/ui/Icon";
import { formatCount } from "@/lib/count";
import { readUserViewer } from "@/lib/user/userViewer";
import type { LiveSearchItem } from "@/service/live/search/liveSearchPort";

import { LiveReserveButton } from "./LiveReserveButton";

const DAY_MS = 24 * 60 * 60 * 1000;

/** 한국 날짜(YYYY-MM-DD) 기준으로 며칠 남았는지. 오늘이면 "오늘", 지났으면 null */
function dDayLabel(iso: string | null) {
  if (!iso) return null;
  const seoulDay = (date: Date) => date.toLocaleDateString("en-CA", { timeZone: "Asia/Seoul" });
  const days = Math.round(
    (Date.parse(seoulDay(new Date(iso))) - Date.parse(seoulDay(new Date()))) / DAY_MS
  );
  if (days < 0) return null;
  return days === 0 ? "오늘" : `D-${days}`;
}

/**
 * 라이브 검색 결과 카드
 * ┌ [● LIVE]            [👁 2,410명] ┐   방송 예정이면 [D-3] … [🔔 라이브 예약하기]
 * │ ● 연관 상품 6개                   │   끝난 방송이면 [방송 종료]
 * └──────────────────────────────────┘
 * [🎟 라이브 전용 최대 10,000원 할인 쿠폰]   ← 쿠폰이 있을 때만
 * 쇼핑몰 이름 / 제목 (두 줄) / #해시태그 · #해시태그
 *
 * 카드 어디를 눌러도 라이브로 간다 (제목 링크가 카드를 덮는다). 예약 버튼만 따로 눌린다.
 */
export async function LiveResultCard({ live }: { live: LiveSearchItem }) {
  // 비회원에게는 "예약 중" 을 보여 주지 않는다
  const member = (await readUserViewer()) !== null;
  const dDay = live.status === "RESERVED" ? dDayLabel(live.scheduledStartAt) : null;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line-soft bg-white shadow-[0_6px_24px_-18px_rgba(19,56,38,0.35)] transition-colors hover:border-secondary-300">
      <div className="relative aspect-[4/3] overflow-hidden bg-surface">
        <MediaImage
          src={live.thumbnailUrl}
          alt=""
          sizes="(min-width: 1280px) 30vw, (min-width: 640px) 50vw, 100vw"
          className="transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
        />
        <div
          className="absolute inset-0 bg-linear-to-t from-black/55 via-transparent to-black/25"
          aria-hidden="true"
        />

        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          {live.status === "LIVE" ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-danger px-2 py-0.5 font-display text-[11px] font-bold text-white">
              <span className="size-1.5 rounded-full bg-white" aria-hidden="true" />
              LIVE
            </span>
          ) : live.status === "RESERVED" ? (
            <span className="rounded-md bg-primary-deep/85 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
              {dDay ?? "방송 예정"}
            </span>
          ) : (
            <span className="rounded-md bg-black/55 px-2 py-0.5 text-[11px] font-bold text-white">
              방송 종료
            </span>
          )}

          {live.status === "LIVE" && live.viewerCount !== null ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1 font-mono text-[11px] font-semibold text-white backdrop-blur-sm">
              <Icon name="eye" size={12} />
              <span className="sr-only">시청자</span>
              {formatCount(live.viewerCount)}명
            </span>
          ) : null}
          {live.status === "RESERVED" ? (
            <LiveReserveButton
              liveId={live.liveId}
              title={live.title}
              initialReserved={member && live.reserved}
            />
          ) : null}
        </div>

        {live.productCount !== null ? (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
            연관 상품 {live.productCount}개
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        {live.maxCouponDiscount ? (
          <p className="mb-3 flex items-center gap-1.5 rounded-lg bg-tertiary/70 px-3 py-2 text-xs font-bold text-secondary">
            <Icon name="ticket" size={15} className="shrink-0" />
            <span className="truncate">
              라이브 전용 최대 {formatCount(live.maxCouponDiscount)}원 할인 쿠폰
            </span>
          </p>
        ) : null}
        <p className="truncate text-[11px] text-neutral-500">{live.shopName}</p>
        {/* 제목이 한 줄이어도 두 줄 높이 → 같은 줄 카드끼리 높이가 같다 */}
        <h3 className="mt-1 line-clamp-2 min-h-[2lh] text-[15px] leading-snug font-bold text-neutral">
          <Link
            href={`/lives/${live.liveId}`}
            className="before:absolute before:inset-0 before:rounded-2xl before:content-[''] hover:text-primary"
          >
            {live.title}
          </Link>
        </h3>
        {live.hashtags.length > 0 ? (
          <p className="mt-auto flex max-h-[calc(1lh+0.75rem)] flex-wrap items-center gap-x-1.5 overflow-hidden pt-3 text-[11px]">
            {live.hashtags.map((tag, index) => (
              <span
                key={tag}
                className={index === 0 ? "font-bold text-secondary" : "text-neutral-500"}
              >
                {index > 0 ? <span aria-hidden="true">· </span> : null}#{tag.replace(/^#+/, "")}
              </span>
            ))}
          </p>
        ) : null}
      </div>
    </article>
  );
}
