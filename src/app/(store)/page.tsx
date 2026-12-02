import { Suspense } from "react";

import { DiscoverHomeView } from "@/components/templates/DiscoverHomeView";
import { getDiscoverHome } from "@/service/discovery/discoveryService";

async function HomeContent() {
  const home = await getDiscoverHome();
  return <DiscoverHomeView home={home} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="mx-auto h-[720px] w-full max-w-[1440px]" />}>
      <HomeContent />
    </Suspense>
  );
}
