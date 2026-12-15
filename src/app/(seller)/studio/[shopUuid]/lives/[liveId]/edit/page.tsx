import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { DashboardSkeleton } from "@/components/seller/dashboard/DashboardSkeleton";
import { LiveForm } from "@/components/seller/lives/LiveForm";
import { SELLER_LIVE_RULES, draftFromDetail } from "@/lib/seller/sellerLiveRules";
import { getStudioContext } from "@/lib/seller/studioContext";
import { isCanceled } from "@/service/live/detail/liveDetailPort";
import { sellerLiveChatEnabled, sellerLiveService } from "@/service/live/seller";

import { loadLiveFormData } from "../../liveFormData";

/** 라이브 수정 (방송 전 라이브만) */
export default function Page({ params }: PageProps<"/studio/[shopUuid]/lives/[liveId]/edit">) {
  return (
    <section className="px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      <Suspense fallback={<DashboardSkeleton />}>
        <EditLiveContent params={params} />
      </Suspense>
    </section>
  );
}

async function EditLiveContent({
  params,
}: {
  params: PageProps<"/studio/[shopUuid]/lives/[liveId]/edit">["params"];
}) {
  const { shopUuid, liveId } = await params;
  const context = await getStudioContext(shopUuid);
  const request = { shopUuid, accessToken: context.accessToken };
  const [detail, data, chatEnabled] = await Promise.all([
    sellerLiveService().getLive(request, liveId),
    loadLiveFormData(request),
    sellerLiveChatEnabled(request, liveId),
  ]);
  await connection();
  if (!detail.data) notFound();

  const now = currentTime();
  const live = detail.data;
  // 취소된 라이브는 상세가 ID·상태만 와서 수정 화면을 열 수 없다
  if (isCanceled(live)) notFound();
  let lock: string | null = null;
  if (live.status !== "CREATED" && live.status !== "READY")
    lock = "방송을 시작했거나 끝난 라이브는 수정할 수 없어요.";
  else if (Date.parse(live.scheduledStartAt) - now < SELLER_LIVE_RULES.editLockMinutes * 60_000)
    lock = `방송 시작 ${SELLER_LIVE_RULES.editLockMinutes}분 전부터는 라이브를 수정할 수 없어요. 방송 준비 화면에서 송출을 확인해 주세요.`;
  return (
    <LiveForm
      mode="edit"
      shopUuid={shopUuid}
      liveId={liveId}
      lock={lock}
      scheduled={live.status === "CREATED" || live.status === "READY"}
      pinned={live.products[0] ?? null}
      products={data.products}
      productsEmptyReason={data.productsEmptyReason}
      coupons={data.coupons}
      slots={data.slots}
      now={now}
      initialDraft={draftFromDetail(live, chatEnabled)}
    />
  );
}

/** 지금 시각 (connection() 뒤에 불러서 요청마다 새 값) */
function currentTime() {
  return Date.now();
}
