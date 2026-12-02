import { Suspense } from "react";

import { LiveShowCard } from "@/components/molecules/LiveShowCard";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import { getCatalog, listLives } from "@/service/discovery/discoveryService";

async function LiveList() {
  await listLives("LIVE");
  const { lives } = getCatalog();

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 py-10 md:px-16">
      <SectionHeading
        title="Happening now"
        subtitle="지금 가장 주목받는 라이브쇼"
        href="/"
        action="홈으로  →"
        pulse
      />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {lives.map((live) => (
          <LiveShowCard key={live.id} live={live} />
        ))}
      </div>
    </section>
  );
}

export default function LiveListPage() {
  return (
    <Suspense fallback={<div className="h-[480px]" />}>
      <LiveList />
    </Suspense>
  );
}
