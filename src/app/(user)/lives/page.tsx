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
        // 얇은 기본 제목 대신 굵고 단단한 제목 (모바일 26px → 태블릿 30px → 데스크톱 34px)
        titleClassName="text-[26px] font-extrabold tracking-[-0.035em] text-primary sm:text-[30px] lg:text-[34px]"
        titleBadge={
          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-secondary">
            LIVE STREAM
          </span>
        }
        description="지금 진행 중인 라이브를 만나보세요. 다양한 쇼핑 라이브를 둘러보고 마음에 드는 방송을 실시간으로 보시면서 쇼핑까지 해보세요!."
      />
      <LiveListBrowser
        basePath="/lives"
        state={state}
        result={response.data}
        errorMessage={response.data ? null : response.message || "라이브 목록을 불러오지 못했어요."}
        now={currentTime()}
        variant="browse"
        framed={false}
        loggedIn={viewer !== null}
      />
    </MypageMain>
  );
}
