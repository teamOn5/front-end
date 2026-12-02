import Image from "next/image";
import Link from "next/link";

import { Price } from "@/components/atoms/Price";
import type { DiscoverHero } from "@/types/discovery";

export function DiscoveryHero({ hero }: { hero: DiscoverHero }) {
  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 pb-12 md:px-16">
      <div className="flex flex-col overflow-hidden rounded-3xl bg-brand-subtle lg:h-[488px] lg:flex-row">
        <div className="flex w-full flex-col gap-[18px] px-6 pt-9 pb-8 lg:w-[504px] lg:pr-6 lg:pl-10">
          <p className="font-display text-[11px] font-bold leading-4 text-brand-primary">
            {hero.eyebrow}
          </p>
          <h1 className="font-display text-[64px] leading-[65px] font-bold tracking-[-3px] text-ink">
            {hero.title[0]}
            <br />
            {hero.title[1]}
          </h1>
          <p className="text-[17px] font-medium leading-[25px] text-ink">{hero.lead}</p>
          <p className="max-w-[420px] text-[14px] leading-5 text-muted">
            {hero.body[0]}
            <br />
            {hero.body[1]}
          </p>
          <Link
            href={`/live/${hero.liveId}`}
            className="flex h-[52px] w-[204px] items-center justify-center rounded-full bg-brand-primary text-[14px] font-bold text-on-primary"
          >
            {hero.action}
          </Link>
          <p className="font-display text-[12px] font-bold leading-[17px] text-muted">
            {hero.indexLabel}
          </p>
        </div>
        <div className="relative min-h-[360px] flex-1 lg:min-h-0">
          <Image
            src={hero.coverSrc}
            alt={hero.headline}
            fill
            sizes="808px"
            className="object-cover"
            priority
          />
          <span className="absolute inset-0 bg-gradient-to-b from-transparent to-black/80" />
          <span className="absolute top-2.5 left-2.5 flex h-6 w-[60px] items-center justify-center rounded-full bg-status-live font-display text-[10px] font-bold text-on-primary">
            {hero.liveBadge}
          </span>
          <span className="absolute top-2.5 right-2.5 flex h-6 min-w-[94px] items-center justify-center rounded-full bg-surface-inverse px-2 font-display text-[10px] font-bold text-on-primary">
            {hero.viewerLabel}
          </span>
          <p className="absolute bottom-[118px] left-7 max-w-[490px] text-[28px] font-bold leading-[41px] text-on-media">
            {hero.headline}
          </p>
          <p className="absolute bottom-[88px] left-7 text-[13px] font-medium leading-[19px] text-on-media">
            {hero.subhead}
          </p>
          <p className="absolute bottom-4 left-3 font-display text-[10px] font-bold leading-[15px] text-on-media">
            {hero.studioLabel}
          </p>
          <Link
            href={`/shop/${hero.productId}`}
            className="absolute right-6 bottom-8 hidden w-[264px] items-start gap-3 rounded-2xl bg-surface p-3 lg:flex"
          >
            <span className="relative h-[120px] w-[78px] shrink-0 overflow-hidden rounded-[9px]">
              <Image
                src={hero.productImageSrc}
                alt={hero.productName}
                fill
                sizes="78px"
                className="object-cover"
              />
            </span>
            <span className="flex min-w-0 flex-col gap-2.5">
              <span className="text-[11px] font-bold leading-4 text-brand-primary">
                {hero.productKicker}
              </span>
              <span className="text-[13px] font-bold leading-[19px] text-ink">
                {hero.productName}
              </span>
              <Price amountWon={hero.productPriceWon} className="text-[18px] leading-[26px]" />
              <span className="text-[11px] leading-4 text-muted">{hero.productAction}</span>
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
