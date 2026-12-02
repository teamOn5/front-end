import Image from "next/image";
import { notFound } from "next/navigation";

import { NotifyButton } from "@/components/atoms/NotifyButton";
import { findUpcoming } from "@/service/discovery/discoveryService";

export default async function ScheduleDetailPage({
  params,
}: {
  params: Promise<{ showId: string }>;
}) {
  const { showId } = await params;
  const show = findUpcoming(showId);
  if (!show) notFound();

  return (
    <section className="mx-auto w-full max-w-[860px] px-4 py-10 md:px-16">
      <div className="overflow-hidden rounded-[14px] bg-surface-subtle">
        <div className="relative h-[280px]">
          <Image src={show.coverSrc} alt={show.title} fill sizes="860px" className="object-cover" />
        </div>
        <div className="flex flex-col gap-2 px-5 py-5">
          <p className="text-[12px] font-bold text-muted">{show.meta}</p>
          <h1 className="text-[28px] font-bold leading-[41px] text-ink">{show.title}</h1>
          <NotifyButton notified={show.notified} />
        </div>
      </div>
    </section>
  );
}
