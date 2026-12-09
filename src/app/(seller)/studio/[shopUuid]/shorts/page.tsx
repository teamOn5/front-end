import { connection } from "next/server";
import { Suspense } from "react";

import { DashboardSkeleton } from "@/components/seller/dashboard/DashboardSkeleton";
import { SellerShortformManagement } from "@/components/seller/shorts/SellerShortformManagement";
import { getStudioContext } from "@/lib/seller/studioContext";
import { sellerShortformService } from "@/service/shortform/seller";

export const metadata = { title: "숏폼 관리 | LIVE PICK" };

/** 숏폼 관리 목록 (오너·직원 공통). (임시) 판매자 숏폼 목록 API 가 없어 가짜 목록 */
export default function Page({ params }: PageProps<"/studio/[shopUuid]/shorts">) {
  return (
    <section className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Suspense fallback={<DashboardSkeleton />}>
        <ShortsContent params={params} />
      </Suspense>
    </section>
  );
}

async function ShortsContent({
  params,
}: {
  params: PageProps<"/studio/[shopUuid]/shorts">["params"];
}) {
  const { shopUuid } = await params;
  const context = await getStudioContext(shopUuid);
  const response = await sellerShortformService().getShortforms({
    shopUuid,
    accessToken: context.accessToken,
  });
  await connection();

  if (!response.data) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-white/60 px-4 text-center">
        <p className="text-sm font-semibold text-neutral">숏폼 목록을 불러오지 못했어요</p>
        <p className="text-xs text-neutral-500">{response.message}</p>
      </div>
    );
  }
  return <SellerShortformManagement shopUuid={shopUuid} initial={response.data} />;
}
