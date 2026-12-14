import Link from "next/link";

import { MediaImage } from "@/components/shared/media/MediaImage";
import { Icon } from "@/components/shared/ui/Icon";
import { formatManCount } from "@/lib/count";
import type { PopularShort } from "@/service/shortform/shortformPort";

/**
 * 실시간 인기 숏폼: 세로 카드 4장
 * 카드: [#순위] [▶ 조회수] … [🛍 소개 상품 N개][#해시태그] @작성자 제목
 *
 * 반응형: 모바일 2열 → md 4열
 */
export function PopularShorts({ shorts }: { shorts: PopularShort[] }) {
  if (shorts.length === 0) {
    return (
      <p className="rounded-2xl border border-line-soft bg-white px-5 py-10 text-center text-sm text-neutral-500">
        아직 인기 숏폼이 없어요.
      </p>
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
      {shorts.map((short) => (
        <li key={short.shortformId}>
          <ShortCard short={short} />
        </li>
      ))}
    </ul>
  );
}

function ShortCard({ short }: { short: PopularShort }) {
  const isTop = short.rank === 1;

  return (
    <Link
      href={`/shorts/${short.shortformId}`}
      className="group relative block aspect-[9/16] overflow-hidden rounded-2xl bg-primary-deep shadow-[0_10px_30px_-18px_rgba(0,0,0,0.6)]"
    >
      <MediaImage
        src={short.thumbnailUrl}
        alt=""
        sizes="(min-width: 768px) 32vw, 80vw"
        className="transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
      />
      <div
        className="absolute inset-0 bg-linear-to-t from-black/85 via-black/10 to-black/25"
        aria-hidden="true"
      />

      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-2.5 sm:p-3">
        <span
          className={
            isTop
              ? "rounded-md bg-owner px-1.5 py-0.5 font-mono text-[11px] font-bold text-primary-deep sm:text-xs"
              : "rounded-md bg-white/25 px-1.5 py-0.5 font-mono text-[11px] font-bold text-white backdrop-blur-sm sm:text-xs"
          }
        >
          #{short.rank}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-black/40 px-2 py-0.5 font-mono text-[10px] font-semibold text-white backdrop-blur-sm">
          <Icon name="play" size={10} fill="currentColor" />
          <span className="sr-only">조회수</span>
          {formatManCount(short.viewCount)}회
        </span>
      </div>

      <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded bg-white/15 px-1.5 py-0.5 text-[9px] text-white/90 backdrop-blur-sm sm:text-[10px]">
            <Icon name="bag" size={10} />
            소개 상품 {short.productCount}개
          </span>
          <span className="text-[10px] font-bold text-owner sm:text-[11px]">#{short.hashtag}</span>
        </div>
        <p className="mt-1.5 truncate text-[10px] font-medium text-owner/80 sm:text-[11px]">
          @{short.creatorHandle}
        </p>
        <p className="mt-0.5 line-clamp-2 text-xs leading-snug font-bold text-white sm:text-sm">
          {short.title}
        </p>
      </div>
    </Link>
  );
}
