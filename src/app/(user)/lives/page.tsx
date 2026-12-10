import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { LiveListBrowser } from "@/components/user/live/list/LiveListBrowser";
import { parseLiveListParams, toLiveListQuery } from "@/components/user/live/list/liveListUrl";
import {
  MypageMain,
  MypagePageHeader,
  MypageSkeleton,
} from "@/components/user/mypage/common/mypageUi";
import { currentTime } from "@/lib/user/mypageFormat";
import { readLiveViewer } from "@/lib/live/liveViewer";
import { liveListService } from "@/service/live/list";

export const metadata: Metadata = {
  title: "라이브 목록 | LIVE PICK",
};

/**
 * 라이브 목록 (/lives?scope=&status=&category=&q=&sort=&view=&page=)
 * 라이브를 한 곳에서 보고 예약한다.
 * - live-service GET /api/v1/lives (진짜 API 준비됨). "최근 시청한 채널"은 백엔드에 없어 가짜
 * - 예약하기: LIVE-27 (기존 라이브 액션)
 */
export default function LiveListPage({ searchParams }: PageProps<"/lives">) {
  return (
    <Suspense fallback={<MypageSkeleton />}>
      <LiveListContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LiveListContent({ searchParams }: Pick<PageProps<"/lives">, "searchParams">) {
  const state = parseLiveListParams(await searchParams);
  const viewer = await readLiveViewer();
  await connection();
  const response = await liveListService().getLives(viewer, toLiveListQuery(state));

  return (
    <MypageMain>
      <MypagePageHeader
        title="라이브 목록"
        titleBadge={
          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-secondary">
            LIVE STREAM
          </span>
        }
        description="관심 쇼핑몰과 라이브 크리에이터를 구독하고, 실시간 방송 시작 알림 및 구독자 전용 쿠폰·특가 혜택을 맞춤 설정할 수 있습니다."
      />
      <LiveListBrowser
        basePath="/lives"
        state={state}
        result={response.data}
        errorMessage={response.data ? null : response.message || "라이브 목록을 불러오지 못했어요."}
        now={currentTime()}
        variant="browse"
        framed={false}
      />
    </MypageMain>
  );
}
