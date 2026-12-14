import Link from "next/link";

import { MediaImage } from "@/components/shared/media/MediaImage";
import { formatManCount } from "@/lib/count";
import type { ShortformSummary } from "@/service/shortform/viewer/shortformViewerPort";

import { ShortformIcon } from "../ShortformIcon";
import { formatDuration } from "../shortformUrl";

/** 목록 카드: 9:16 썸네일(없으면 자리표시자) + 길이 · 제목 · 쇼핑몰 · 조회수 */
export function ShortformCard({ short, href }: { short: ShortformSummary; href: string }) {
  return (
    <Link href={href} className="group block focus-visible:outline-none">
      <div className="relative aspect-[9/16] overflow-hidden rounded-xl border border-line-soft bg-surface transition-shadow group-hover:shadow-[0_14px_30px_-18px_rgba(19,56,38,0.55)] group-focus-visible:ring-2 group-focus-visible:ring-secondary">
        {short.thumbnailUrl ? (
          <MediaImage
            src={short.thumbnailUrl}
            alt={short.title}
            sizes="(min-width: 1280px) 18vw, (min-width: 768px) 30vw, 45vw"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-b from-surface to-page text-neutral-400">
            <ShortformIcon name="play" size={28} />
            <span className="text-[11px]">9:16 썸네일</span>
          </div>
        )}
        <span className="absolute right-2 bottom-2 rounded-md bg-neutral/85 px-1.5 py-0.5 font-mono text-[11px] font-bold text-white">
          {formatDuration(short.durationSeconds)}
        </span>
      </div>
      <h3 className="mt-2.5 truncate text-sm font-bold text-neutral group-hover:text-secondary sm:text-[15px]">
        {short.title}
      </h3>
      <p className="mt-0.5 truncate text-xs text-neutral-500">{short.shopName}</p>
      <p className="mt-0.5 text-[11px] text-neutral-400">
        조회수 {formatManCount(short.viewCount)} 회
      </p>
    </Link>
  );
}
