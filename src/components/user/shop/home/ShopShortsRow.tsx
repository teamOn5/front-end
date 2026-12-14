import Link from "next/link";

import { MediaImage } from "@/components/shared/media/MediaImage";
import { Icon } from "@/components/shared/ui/Icon";
import { formatManCount } from "@/lib/count";
import { formatWon } from "@/lib/money";
import type { ShopShort } from "@/service/shortform/shop";

/**
 * 실시간 인기 숏폼 (세로 9:16 카드 4개)
 * 모바일은 가로로 밀어서 본다.
 */
export function ShopShortsRow({ shorts }: { shorts: ShopShort[] }) {
  if (shorts.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-line bg-white/60 px-4 py-12 text-center text-xs text-neutral-500">
        아직 등록된 숏폼이 없어요.
      </p>
    );
  }
  return (
    <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0 lg:gap-4">
      {shorts.map((short) => (
        <li key={short.shortId} className="w-[60%] shrink-0 snap-start sm:w-[40%] md:w-auto">
          <article className="relative aspect-[9/16] overflow-hidden rounded-2xl bg-primary md:aspect-[2/3]">
            <MediaImage src={short.thumbnailUrl} alt="" sizes="(min-width: 768px) 24vw, 60vw" />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/95 via-primary/10 to-transparent" />
            <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-black/45 px-2 py-0.5 font-mono text-[10px] font-semibold text-white backdrop-blur-sm">
              <Icon name="play" size={10} />
              {formatManCount(short.viewCount)}
            </span>
            <div className="absolute inset-x-3 bottom-3">
              <h3 className="line-clamp-2 text-[13px] font-semibold leading-snug text-white">
                <Link href="/shorts" className="after:absolute after:inset-0">
                  {short.title}
                </Link>
              </h3>
              <p className="mt-2 flex items-center gap-1.5 truncate rounded-lg bg-white/95 px-2 py-1.5 text-[10px] font-semibold text-neutral">
                <Icon name="bag" size={11} />
                <span className="truncate">{short.product.name}</span>
                <span className="ml-auto shrink-0 font-mono">{formatWon(short.product.price)}</span>
              </p>
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}
