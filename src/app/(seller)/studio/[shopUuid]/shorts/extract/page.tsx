import { connection } from "next/server";
import { Suspense } from "react";

import { DashboardSkeleton } from "@/components/seller/dashboard/DashboardSkeleton";
import { SellerShortformExtract } from "@/components/seller/shorts/SellerShortformExtract";
import { getStudioContext } from "@/lib/seller/studioContext";

import { loadEndedLives, loadShortformFormData } from "../shortformFormData";

export const metadata = { title: "라이브에서 숏폼 추출 | LIVE PICK" };

/** 라이브 → 숏폼 추출 (화면만. 클립 생성 API 연동 전) */
export default function Page({ params }: PageProps<"/studio/[shopUuid]/shorts/extract">) {
  return (
    <section className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Suspense fallback={<DashboardSkeleton />}>
        <ExtractContent params={params} />
      </Suspense>
    </section>
  );
}

async function ExtractContent({
  params,
}: {
  params: PageProps<"/studio/[shopUuid]/shorts/extract">["params"];
}) {
  const { shopUuid } = await params;
  const context = await getStudioContext(shopUuid);
  const request = { shopUuid, accessToken: context.accessToken };
  const [lives, data] = await Promise.all([
    loadEndedLives(request),
    loadShortformFormData(request),
  ]);
  await connection();
  return <SellerShortformExtract shopUuid={shopUuid} lives={lives} categories={data.categories} />;
}
