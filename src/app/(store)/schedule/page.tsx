import { Suspense } from "react";

import { SectionHeading } from "@/components/molecules/SectionHeading";
import { UpcomingShowCard } from "@/components/molecules/UpcomingShowCard";
import { getCatalog, listLives } from "@/service/discovery/discoveryService";

async function ScheduleList() {
  await listLives("WAITING");
  const { upcoming } = getCatalog();

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 py-10 md:px-16">
      <SectionHeading
        title="Worth the wait"
        subtitle="놓치고 싶지 않은 다음 라이브"
        href="/"
        action="홈으로  →"
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {upcoming.map((show) => (
          <UpcomingShowCard key={show.id} show={show} />
        ))}
      </div>
    </section>
  );
}

export default function SchedulePage() {
  return (
    <Suspense fallback={<div className="h-[420px]" />}>
      <ScheduleList />
    </Suspense>
  );
}
