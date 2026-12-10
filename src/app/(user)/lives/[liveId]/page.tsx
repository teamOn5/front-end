import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { LiveDetailView } from "@/components/user/live/detail/LiveDetailView";
import { LiveLoginGate } from "@/components/user/live/detail/LiveLoginGate";
import { readLiveViewer } from "@/lib/live/liveViewer";
import { liveDetailService } from "@/service/live/detail";
import { isCanceled } from "@/service/live/detail/liveDetailPort";

export const metadata: Metadata = { title: "라이브 | LIVE PICK" };

/**
 * 라이브 상세 (/lives/{liveId}) — live-service LIVE-19 GET /api/v1/lives/{liveId}
 * 로그인한 사람만 본다. 로그인 전이면 "로그인이 필요합니다" 창(로그인하기 / 취소)을 띄운다.
 * 상태·시청자 수가 계속 바뀌어 요청마다 불러온다 (<Suspense> 안에서).
 */
export default function LivePage({ params }: PageProps<"/lives/[liveId]">) {
  return (
    <Suspense fallback={<LiveSkeleton />}>
      <LiveContent params={params} />
    </Suspense>
  );
}

async function LiveContent({ params }: Pick<PageProps<"/lives/[liveId]">, "params">) {
  const { liveId } = await params;
  const viewer = await readLiveViewer();
  const gate = (
    <>
      <LiveSkeleton />
      <LiveLoginGate liveId={liveId} />
    </>
  );
  if (!viewer) return gate;

  const service = liveDetailService();
  const response = await service.getDetail(viewer, liveId);
  // 토큰 만료 등으로 다시 로그인해야 할 때도 같은 창
  if (response.status === 401) return gate;
  if (response.status === 404 || response.status === 400) notFound();
  const detail = response.data;
  if (!detail) {
    return (
      <p className="mx-auto my-16 max-w-xl rounded-2xl border border-dashed border-line bg-white/60 px-4 py-16 text-center text-sm text-neutral-500">
        {response.message || "라이브를 불러오지 못했어요. 잠시 후 다시 시도해 주세요."}
      </p>
    );
  }

  // 끊김·취소 화면의 "이어서 진행되는 라이브" 는 처음부터 필요할 때만 서버에서 같이 읽는다
  const needsUpcoming = isCanceled(detail) || detail.status === "PAUSED";
  const upcoming = needsUpcoming ? ((await service.getUpcoming(viewer, 3)).data ?? []) : null;

  return <LiveDetailView initial={detail} upcoming={upcoming} />;
}

function LiveSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 lg:px-8 lg:py-6"
      aria-busy="true"
    >
      <div className="h-7 w-72 max-w-full animate-pulse rounded-full bg-white/80" />
      <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex flex-col gap-5">
          <div className="aspect-video animate-pulse rounded-2xl bg-primary/80" />
          <div className="h-72 animate-pulse rounded-3xl bg-white/80" />
        </div>
        <div className="h-[640px] animate-pulse rounded-3xl bg-white/80" />
      </div>
    </div>
  );
}
