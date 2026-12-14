"use client";

import { useEffect, useState } from "react";

import { stageWithoutVideo } from "@/lib/live/liveRules";
import {
  isCanceled,
  type LiveDetail,
  type UpcomingLive,
} from "@/service/live/detail/liveDetailPort";

import { LivePlayerSlot } from "../player/LivePlayerSlot";
import { useLivePlayer } from "../player/LivePlayerProvider";
import { LiveInfoCard } from "./LiveInfoCard";
import { LiveSideNote, LiveTopBar, LiveUpcomingSection } from "./LiveSections";
import { LiveSidePanel } from "./LiveSidePanel";

/**
 * 라이브 상세 (/lives/{liveId})
 * ┌ 상태 · 위치 ────────────────────────────┐
 * │ 영상 (앱 공용 플레이어가 붙는 자리) │ 상품 / 쿠폰 / 채팅 │
 * │ 제목 · 쇼핑몰 · 호스트 · 설명 · 태그  │ 상태 안내 카드     │
 * └ (끊김·취소) 이어서 진행되는 라이브 ────────┘
 * 이 화면을 떠나도 영상은 오른쪽 아래(PIP)에서 계속된다.
 */
export function LiveDetailView({
  initial,
  upcoming,
}: {
  initial: LiveDetail;
  upcoming: UpcomingLive[] | null;
}) {
  const player = useLivePlayer();
  const { open } = player;

  // 서버에서 받은 최신 상세로 플레이어를 연다 (PIP 중 다른 라이브면 교체)
  useEffect(() => {
    open(initial);
  }, [open, initial]);

  const detail = player.detail?.liveId === initial.liveId ? player.detail : initial;
  const stage =
    (player.detail?.liveId === initial.liveId ? player.stage : null) ?? stageWithoutVideo(detail);

  // 종료 뒤 "총 N명 시청" 은 응답에 없어서, 보는 동안 본 가장 큰 시청자 수를 기억한다
  const [peakViewers, setPeakViewers] = useState<number | null>(null);
  const viewers = isCanceled(detail) ? null : detail.viewerCount;
  if (viewers !== null && viewers > (peakViewers ?? 0)) setPeakViewers(viewers);

  if (isCanceled(detail)) {
    return (
      <div className="mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
        <LiveTopBar detail={detail} stage="canceled" peakViewers={null} />
        <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
          <LivePlayerSlot liveId={detail.liveId} />
          <div className="flex flex-col justify-center gap-3 rounded-3xl bg-white p-6 text-sm leading-6 text-neutral-700 shadow-sm">
            <p className="text-lg font-semibold text-neutral">취소된 라이브예요</p>
            <p>
              예정되어 있던 방송이 취소되어 볼 수 없어요. 아래에서 곧 시작하는 다른 라이브를 만나
              보세요.
            </p>
          </div>
        </div>
        <LiveUpcomingSection initial={upcoming} />
      </div>
    );
  }

  const showUpcoming = stage === "disconnected";

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
      <LiveTopBar detail={detail} stage={stage} peakViewers={peakViewers} />

      <div className="mt-4 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px] xl:gap-7">
        <div className="flex min-w-0 flex-col gap-5">
          <LivePlayerSlot liveId={detail.liveId} />
          <LiveInfoCard detail={detail} peakViewers={peakViewers} />
        </div>

        {/*
          큰 화면: 왼쪽 열 높이만큼 늘어나되(아래 끝이 왼쪽과 맞는다) 화면 높이를 넘지 않고 붙어 있는다.
          탭 안 목록만 스크롤된다.
        */}
        <aside className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-[calc(var(--header-h)+1rem)] lg:max-h-[calc(100dvh-var(--header-h)-5.5rem)] lg:min-h-[520px] lg:self-stretch">
          <LiveSidePanel detail={detail} />
          <LiveSideNote stage={stage} />
        </aside>
      </div>

      {showUpcoming ? <LiveUpcomingSection initial={upcoming} /> : null}
    </div>
  );
}
