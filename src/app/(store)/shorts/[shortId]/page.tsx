import Image from "next/image";
import { notFound } from "next/navigation";

import { findShort } from "@/service/discovery/discoveryService";

export default async function ShortDetailPage({
  params,
}: {
  params: Promise<{ shortId: string }>;
}) {
  const { shortId } = await params;
  const clip = findShort(shortId);
  if (!clip) notFound();

  return (
    <section className="mx-auto w-full max-w-[420px] px-4 py-10">
      <div className="relative h-[640px] overflow-hidden rounded-xl">
        <Image src={clip.imageSrc} alt={clip.title} fill sizes="420px" className="object-cover" />
        <span className="absolute inset-x-0 bottom-0 flex h-[76px] flex-col gap-2 bg-surface-inverse px-3 pt-3 text-on-media">
          <span className="text-[14px] font-bold">{clip.title}</span>
          <span className="text-[10px]">{clip.viewsLabel}</span>
        </span>
      </div>
    </section>
  );
}
