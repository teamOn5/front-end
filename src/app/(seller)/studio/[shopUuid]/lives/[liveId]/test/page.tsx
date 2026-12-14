import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { DashboardSkeleton } from "@/components/seller/dashboard/DashboardSkeleton";
import { LiveEquipmentTest } from "@/components/seller/lives/studio/LiveEquipmentTest";
import { statusGroup } from "@/lib/seller/sellerLiveRules";
import { getStudioContext } from "@/lib/seller/studioContext";
import { isCanceled } from "@/service/live/detail/liveDetailPort";
import { sellerLiveService } from "@/service/live/seller";

/** STEP 02 방송 장비 테스트 (예약한 라이브의 스트림 키로 OBS 송출 확인 → 통과해야 생성 완료) */
export default function Page({
  params,
  searchParams,
}: PageProps<"/studio/[shopUuid]/lives/[liveId]/test">) {
  return (
    <section className="px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      <Suspense fallback={<DashboardSkeleton />}>
        <TestContent params={params} searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function TestContent({
  params,
  searchParams,
}: Pick<PageProps<"/studio/[shopUuid]/lives/[liveId]/test">, "params" | "searchParams">) {
  const [{ shopUuid, liveId }, query] = await Promise.all([params, searchParams]);
  const context = await getStudioContext(shopUuid);
  const request = { shopUuid, accessToken: context.accessToken };
  const service = sellerLiveService();
  let detail = await service.getLive(request, liveId);
  // 방금 만든 라이브는 조회용 데이터에 반영되기까지 몇 초 걸려 404 가 온다 → 잠깐 기다렸다 다시 읽는다
  for (let tried = 0; query.from === "create" && detail.status === 404 && tried < 8; tried += 1) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    detail = await service.getLive(request, liveId);
  }
  if (!detail.data || isCanceled(detail.data)) notFound();
  // 방송을 시작했거나 끝난 라이브는 장비 테스트가 필요 없다 → 대시보드로
  if (statusGroup(detail.data.status) !== "waiting")
    redirect(`/studio/${encodeURIComponent(shopUuid)}/lives/${encodeURIComponent(liveId)}`);
  const preflight = await service.getPreflight(request, liveId);
  await connection();

  return (
    <LiveEquipmentTest
      shopUuid={shopUuid}
      detail={detail.data}
      initialPreflight={preflight.data}
      fromCreate={query.from === "create"}
      now={currentTime()}
    />
  );
}

/** 지금 시각 (connection() 뒤에 불러서 요청마다 새 값) */
function currentTime() {
  return Date.now();
}
