import { connection } from "next/server";
import { Suspense } from "react";

import { DashboardSkeleton } from "@/components/seller/dashboard/DashboardSkeleton";
import { LiveManagement } from "@/components/seller/lives/LiveManagement";
import { getStudioContext } from "@/lib/seller/studioContext";
import { isCanceled, type LiveDetailBody } from "@/service/live/detail/liveDetailPort";
import { sellerLiveService } from "@/service/live/seller";
import type { SellerLiveQuery } from "@/service/live/seller/sellerLivePort";

export const metadata = { title: "라이브 관리 | LIVE PICK" };

const FIRST_QUERY: SellerLiveQuery = {
  status: [],
  category: null,
  keyword: "",
  sort: "LATEST",
  page: 0,
  size: 10,
};

/** 라이브 관리 목록 (오너·직원 공통) */
export default function Page({ params }: PageProps<"/studio/[shopUuid]/lives">) {
  return (
    <section className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Suspense fallback={<DashboardSkeleton />}>
        <LivesContent params={params} />
      </Suspense>
    </section>
  );
}

async function LivesContent({
  params,
}: {
  params: PageProps<"/studio/[shopUuid]/lives">["params"];
}) {
  const { shopUuid } = await params;
  // 로그인 확인(세션 읽기)이 먼저다. 가짜 응답이 지금 시각을 쓰기 때문
  const context = await getStudioContext(shopUuid);
  const request = { shopUuid, accessToken: context.accessToken };
  const service = sellerLiveService();
  const [list, counts, schedule] = await Promise.all([
    service.getLives(request, FIRST_QUERY),
    service.getStatusCounts(request, { category: null, keyword: "" }),
    // 이번 주 방송 현황 · 장비 테스트 (예정순)
    service.getLives(request, { ...FIRST_QUERY, sort: "SCHEDULED", size: 50 }),
  ]);
  await connection();

  if (!list.data) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-white/60 px-4 text-center">
        <p className="text-sm font-semibold text-neutral">라이브 목록을 불러오지 못했어요</p>
        <p className="text-xs text-neutral-500">{list.message}</p>
      </div>
    );
  }

  const running = schedule.data?.content.find(
    (item) => item.status === "RUNNING" || item.status === "PAUSED"
  );
  let onAir: LiveDetailBody | null = null;
  if (running) {
    const detail = await service.getLive(request, running.liveId);
    if (detail.data && !isCanceled(detail.data)) onAir = detail.data;
  }

  return (
    <LiveManagement
      shopUuid={shopUuid}
      initial={{ page: list.data, counts: counts.data }}
      initialQuery={FIRST_QUERY}
      now={currentTime()}
      onAir={onAir}
      schedule={schedule.data?.content ?? []}
    />
  );
}

/** 지금 시각 (connection() 뒤에 불러서 요청마다 새 값) */
function currentTime() {
  return Date.now();
}
