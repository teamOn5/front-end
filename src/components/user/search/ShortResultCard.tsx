import Link from "next/link";

import { MediaImage } from "@/components/shared/media/MediaImage";
import { Icon } from "@/components/shared/ui/Icon";
import { formatCompactK } from "@/lib/count";
import type { ShortformSearchItem } from "@/service/shortform/search/shortformSearchPort";

/** 숏폼 검색 결과 카드: 세로 사진 + [▶] + 👁 조회수 + 제목 두 줄 */
export function ShortResultCard({ short }: { short: ShortformSearchItem }) {
  return (
    <Link
      href={`/shorts/${short.shortformId}`}
      className="group relative block aspect-[3/5] overflow-hidden rounded-2xl bg-primary-deep shadow-[0_10px_30px_-18px_rgba(0,0,0,0.6)]"
    >
      <MediaImage
        src={short.thumbnailUrl}
        alt=""
        sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 45vw"
        className="transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
      />
      <div
        className="absolute inset-0 bg-linear-to-t from-black/85 via-black/5 to-transparent"
        aria-hidden="true"
      />

      <span className="absolute top-2.5 right-2.5 grid size-8 place-items-center rounded-full bg-black/45 text-white backdrop-blur-sm">
        <Icon name="play" size={13} fill="currentColor" />
      </span>

      <div className="absolute inset-x-0 bottom-0 p-3">
        <p className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-white/90">
          <Icon name="eye" size={12} />
          <span className="sr-only">조회수</span>
          {formatCompactK(short.viewCount).toUpperCase()}
        </p>
        <p className="mt-1 line-clamp-2 text-[13px] leading-snug font-bold text-white sm:text-sm">
          {short.title}
        </p>
      </div>
    </Link>
  );
}
