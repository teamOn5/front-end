import Image from "next/image";
import Link from "next/link";

import { Price } from "@/components/atoms/Price";
import type { LiveShow } from "@/types/discovery";

export function LiveShowCard({ live }: { live: LiveShow }) {
  return (
    <article className="flex h-full flex-col">
      <Link
        href={`/live/${live.id}`}
        className="relative block h-[248px] overflow-hidden rounded-xl"
      >
        <Image src={live.coverSrc} alt={live.title} fill sizes="310px" className="object-cover" />
        <span className="absolute inset-0 bg-gradient-to-b from-transparent to-surface-inverse/85" />
        {live.badgeLayout === "pair" ? (
          <span className="absolute top-3 left-3 flex gap-2">
            <span className="flex h-6 w-[50px] items-center justify-center rounded-full bg-status-live font-display text-[13px] font-bold text-on-media">
              LIVE
            </span>
            <span className="flex h-6 min-w-[82px] items-center justify-center rounded-full bg-surface-inverse px-2 text-[13px] font-bold text-on-media">
              {live.viewerLabel}
            </span>
          </span>
        ) : (
          <>
            <span className="absolute top-2.5 left-2.5 flex h-6 w-[60px] items-center justify-center rounded-full bg-status-live font-display text-[10px] font-bold text-on-primary">
              LIVE
            </span>
            <span className="absolute top-2.5 right-2.5 flex h-6 min-w-[94px] items-center justify-center rounded-full bg-surface-inverse px-2 font-display text-[10px] font-bold text-on-primary">
              {live.viewerLabel}
            </span>
          </>
        )}
        <span className="absolute bottom-3 left-3 font-display text-[12px] font-bold text-on-media">
          {live.brand}
        </span>
      </Link>
      <Link
        href={`/live/${live.id}`}
        className="mt-3 block text-[17px] font-bold leading-6 text-ink"
      >
        {live.title}
      </Link>
      <p className="mt-1 text-[11px] leading-4 text-muted">
        {live.brand} · {live.categoryLabel}
      </p>
      <div className="my-3 h-px bg-line" />
      <Link href={`/shop/${live.productId}`} className="flex gap-3">
        <span className="relative h-16 w-[52px] shrink-0 overflow-hidden rounded-md">
          <Image
            src={live.productThumbSrc}
            alt={live.productName}
            fill
            sizes="52px"
            className="object-cover"
          />
        </span>
        <span className="min-w-0">
          <span className="block text-[12px] leading-[17px] text-muted">{live.productName}</span>
          <Price amountWon={live.priceWon} className="text-[17px] leading-[25px]" />
        </span>
      </Link>
    </article>
  );
}
