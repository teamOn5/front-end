import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { DashboardSkeleton } from "@/components/seller/dashboard/DashboardSkeleton";
import { LiveBroadcastStudio } from "@/components/seller/lives/studio/LiveBroadcastStudio";
import { needsEquipmentTest, statusGroup } from "@/lib/seller/sellerLiveRules";
import { getStudioContext } from "@/lib/seller/studioContext";
import { isCanceled } from "@/service/live/detail/liveDetailPort";
import { sellerLiveChatEnabled, sellerLiveService } from "@/service/live/seller";

export const metadata = { title: "라이브 대시보드 | LIVE PICK" };

/** 라이브 준비하기(OBS 송출 점검 → 방송 시작) · 방송 중 대시보드 · 종료 결과 */
export default function Page({ params }: PageProps<"/studio/[shopUuid]/lives/[liveId]">) {
  return (
    <section className="px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      <Suspense fallback={<DashboardSkeleton />}>
        <StudioContent params={params} />
      </Suspense>
    </section>
  );
}

async function StudioContent({
  params,
}: {
  params: PageProps<"/studio/[shopUuid]/lives/[liveId]">["params"];
}) {
  const { shopUuid, liveId } = await params;
  const context = await getStudioContext(shopUuid);
  const request = { shopUuid, accessToken: context.accessToken };
  const service = sellerLiveService();
  const [detail, chatEnabled] = await Promise.all([
    service.getLive(request, liveId),
    sellerLiveChatEnabled(request, liveId),
  ]);
  if (!detail.data || isCanceled(detail.data)) notFound();
  // 방송 전·방송 중에만 송출 점검 (스트림 키·송출 서버 주소)
  const preflight =
    statusGroup(detail.data.status) === "ended"
      ? null
      : await service.getPreflight(request, liveId);
  // 장비 테스트(송출 점검)를 한 번도 통과하지 못한 라이브는 생성이 끝나지 않았다 → 장비 테스트부터
  if (needsEquipmentTest(detail.data.status, preflight?.data?.ingestChecked))
    redirect(`/studio/${encodeURIComponent(shopUuid)}/lives/${encodeURIComponent(liveId)}/test`);
  await connection();

  return (
    <LiveBroadcastStudio
      shopUuid={shopUuid}
      initialDetail={detail.data}
      initialPreflight={preflight?.data ?? null}
      initialChatEnabled={chatEnabled}
      now={currentTime()}
    />
  );
}

/** 지금 시각 (connection() 뒤에 불러서 요청마다 새 값) */
function currentTime() {
  return Date.now();
}
