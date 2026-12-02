import Image from "next/image";
import Link from "next/link";

import { NotifyButton } from "@/components/atoms/NotifyButton";
import type { UpcomingShow } from "@/types/discovery";

export function UpcomingShowCard({ show }: { show: UpcomingShow }) {
  return (
    <article className="overflow-hidden rounded-[14px] bg-surface-subtle">
      <Link href={`/schedule/${show.id}`} className="relative block h-[168px]">
        <Image src={show.coverSrc} alt={show.title} fill sizes="422px" className="object-cover" />
      </Link>
      <div className="flex flex-col gap-1.5 px-4 pt-3 pb-4">
        <p className="text-[10px] font-bold leading-[15px] text-muted">{show.meta}</p>
        <Link
          href={`/schedule/${show.id}`}
          className="text-[17px] font-bold leading-[25px] text-ink"
        >
          {show.title}
        </Link>
        <NotifyButton notified={show.notified} />
      </div>
    </article>
  );
}
