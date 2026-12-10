import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { LiveListBrowser } from "@/components/user/live/list/LiveListBrowser";
import { parseLiveListParams, toLiveListQuery } from "@/components/user/live/list/liveListUrl";
import { MypageIcon } from "@/components/user/mypage/common/MypageIcon";
import {
  MypageMain,
  MypagePageHeader,
  MypageSkeleton,
} from "@/components/user/mypage/common/mypageUi";
import { mypageRoutes } from "@/config/user/mypageNavigation";
import { currentTime } from "@/lib/user/mypageFormat";
import { requireUserViewer } from "@/lib/user/userViewer";
import { liveListService } from "@/service/live/list";

export const metadata: Metadata = {
  title: "라이브 관리 | LIVE PICK",
};

/**
 * 구독 관리 > 라이브 예약 (/mypage/subscriptions/lives)
 * 처음에는 "라이브 예약 중" 범위로 보여 준다. 목록 API 는 /lives 와 같다.
 */
export default function MypageLiveReservationsPage({
  searchParams,
}: PageProps<"/mypage/subscriptions/lives">) {
  return (
    <Suspense fallback={<MypageSkeleton />}>
      <ReservationsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ReservationsContent({
  searchParams,
}: Pick<PageProps<"/mypage/subscriptions/lives">, "searchParams">) {
  const params = await searchParams;
  const state = parseLiveListParams(params, { scope: "ALL" });
  const viewer = await requireUserViewer(mypageRoutes.liveReservations);
  await connection();
  const response = await liveListService().getLives(viewer, toLiveListQuery(state));

  return (
    <MypageMain>
      <MypagePageHeader
        crumbs={[
          { label: "마이페이지", href: mypageRoutes.home },
          { label: "구독 관리", href: mypageRoutes.subscriptions },
          { label: "라이브 예약" },
        ]}
        title="라이브 관리"
        description="관심 쇼핑몰과 라이브 크리에이터를 구독하고, 실시간 방송 시작 알림 및 구독자 전용 쿠폰·특가 혜택을 맞춤 설정할 수 있습니다."
        actions={
          <Link
            href={mypageRoutes.notifications}
            className="inline-flex items-center gap-2 rounded-lg bg-surface px-4 py-2.5 text-sm text-neutral hover:bg-tertiary"
          >
            <MypageIcon name="sliders" size={16} />
            알림 설정
          </Link>
        }
      />
      <LiveListBrowser
        basePath={mypageRoutes.liveReservations}
        state={state}
        result={response.data}
        errorMessage={response.data ? null : response.message || "라이브 목록을 불러오지 못했어요."}
        now={currentTime()}
        variant="manage"
        framed
        loggedIn
      />
    </MypageMain>
  );
}
