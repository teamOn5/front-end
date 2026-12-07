import { connection } from "next/server";
import { Suspense } from "react";

import { DashboardSkeleton } from "@/components/seller/dashboard/DashboardSkeleton";
import { SellerDashboardView } from "@/components/seller/dashboard/SellerDashboardView";
import { getStudioContext } from "@/lib/seller/studioContext";
import { getSellerDashboard } from "@/service/sellerDashboard";

export const metadata = { title: "대시보드 | LIVE PICK" };

/** 판매자 대시보드 홈. 같은 API 를 쓰고, 응답의 sellerRole(OWNER/STAFF)로 화면을 나눈다 */
export default function Page({ params }: PageProps<"/studio/[shopUuid]">) {
  return (
    <section className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent params={params} />
      </Suspense>
    </section>
  );
}

async function DashboardContent({ params }: { params: PageProps<"/studio/[shopUuid]">["params"] }) {
  const { shopUuid } = await params;
  const context = await getStudioContext(shopUuid);
  const result = await getSellerDashboard(shopUuid, context.accessToken);
  // "몇 분 전", 쿠폰 마감 계산에 지금 시각을 쓰므로 요청마다 새로 그린다
  await connection();

  if (!result.ok) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-white/60 px-4 text-center">
        <p className="text-sm font-semibold text-neutral">대시보드를 불러오지 못했어요</p>
        <p className="text-xs text-neutral-500">{result.message}</p>
      </div>
    );
  }

  return <SellerDashboardView dashboard={result.dashboard} now={currentTime()} />;
}

/** 지금 시각 (connection() 뒤에 불러서 요청마다 새 값) */
function currentTime() {
  return Date.now();
}
