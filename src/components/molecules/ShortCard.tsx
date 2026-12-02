import Image from "next/image";
import Link from "next/link";

import type { ShortClip } from "@/types/discovery";

export function ShortCard({ clip }: { clip: ShortClip }) {
  return (
    <Link
      href={`/shorts/${clip.id}`}
      className="relative block h-[330px] overflow-hidden rounded-xl"
    >
      <Image src={clip.imageSrc} alt={clip.title} fill sizes="248px" className="object-cover" />
      <span className="absolute top-3 left-3 flex size-7 items-center justify-center rounded-full bg-surface font-display text-[10px] font-bold text-ink">
        ▶
      </span>
      <span className="absolute inset-x-0 bottom-0 flex h-[76px] flex-col gap-2 bg-surface-inverse px-3 pt-3 text-on-media">
        <span className="text-[14px] font-bold leading-5">{clip.title}</span>
        <span className="text-[10px] leading-[15px]">{clip.viewsLabel}</span>
      </span>
    </Link>
  );
}
