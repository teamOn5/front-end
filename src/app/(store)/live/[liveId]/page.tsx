import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Price } from "@/components/atoms/Price";
import { findLive } from "@/service/discovery/discoveryService";

export default async function LiveDetailPage({ params }: { params: Promise<{ liveId: string }> }) {
  const { liveId } = await params;
  const live = findLive(liveId);
  if (!live) notFound();

  return (
    <section className="mx-auto grid w-full max-w-[1440px] gap-8 px-4 py-10 md:px-16 lg:grid-cols-[minmax(0,1.4fr)_360px]">
      <div className="relative h-[420px] overflow-hidden rounded-3xl">
        <Image src={live.coverSrc} alt={live.title} fill sizes="800px" className="object-cover" />
        <span className="absolute top-4 left-4 flex h-6 w-[60px] items-center justify-center rounded-full bg-status-live font-display text-[10px] font-bold text-on-primary">
          LIVE
        </span>
      </div>
      <div className="flex flex-col gap-3">
        <p className="font-display text-[12px] font-bold text-muted">{live.brand}</p>
        <h1 className="text-[28px] font-bold leading-[41px] text-ink">{live.title}</h1>
        <p className="text-[14px] text-muted">
          {live.brand} · {live.categoryLabel}
        </p>
        <p className="text-[13px] text-muted">{live.viewerLabel}</p>
        <Link
          href={`/shop/${live.productId}`}
          className="mt-4 flex items-center gap-3 rounded-2xl bg-surface-subtle p-3"
        >
          <span className="relative h-16 w-[52px] overflow-hidden rounded-md">
            <Image src={live.productThumbSrc} alt="" fill sizes="52px" className="object-cover" />
          </span>
          <span>
            <span className="block text-[13px] text-muted">{live.productName}</span>
            <Price amountWon={live.priceWon} className="text-[18px] leading-[26px]" />
          </span>
        </Link>
      </div>
    </section>
  );
}
