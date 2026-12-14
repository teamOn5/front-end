"use client";

import Image from "@/components/shared/media/AppImage";
import { useEffect, useState } from "react";

import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { useHlsVideo } from "@/components/user/live/player/useHlsVideo";
import { cn } from "@/lib/cn";
import { minutesLabel } from "@/lib/seller/sellerLiveRules";
import type { LiveDetailBody } from "@/service/live/detail/liveDetailPort";
import type { SellerLivePreflight } from "@/service/live/seller/sellerLivePort";

import { LiveStageChat } from "./LiveStageChat";
import type { StudioChat } from "./useStudioChat";

export type StudioPhase = "prepare" | "onAir" | "ended";

type LiveStageProps = {
  detail: LiveDetailBody;
  preflight: SellerLivePreflight | null;
  phase: StudioPhase;
  chatEnabled: boolean;
  now: number;
  /** 방송 중이면 화면 위에 실시간 채팅을 겹쳐 보여 준다 */
  chat?: StudioChat;
  /** 미리보기 영상이 실제로 재생되는지 (장비 테스트의 "영상 수신" 확인) */
  onPlayingChange?: (playing: boolean) => void;
};

/**
 * 미리보기 화면. 방송 전에는 OBS 가 보낸 영상(previewPlaybackUrl),
 * 방송 중에는 시청자와 같은 영상(playbackUrl), 끝나면 다시보기(replay)를 튼다.
 * 판매자 화면이라 소리는 끈다 (스피커 소리가 다시 마이크로 들어가지 않게).
 */
export function LiveStage({
  detail,
  preflight,
  phase,
  chatEnabled,
  now,
  chat,
  onPlayingChange,
}: LiveStageProps) {
  const [chatShown, setChatShown] = useState(true);
  const overlay = phase === "onAir" && chat !== undefined;
  const src =
    phase === "onAir"
      ? (detail.playbackUrl ?? preflight?.previewPlaybackUrl ?? null)
      : phase === "prepare"
        ? // 방송 전 미리보기 주소는 OBS 를 켜기 전에도 오지만, 송출이 들어와야 영상이 생긴다
          preflight?.ingestConnected
          ? (preflight.previewPlaybackUrl ?? null)
          : null
        : (detail.replay?.videoUrl ?? null);
  const { videoRef, state } = useHlsVideo(src);
  const playing = Boolean(src) && state === "playing";

  useEffect(() => {
    onPlayingChange?.(playing);
  }, [playing, onPlayingChange]);

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-2xl bg-[#0d1a14]",
        // 방송 중에는 채팅을 겹쳐 보므로 화면을 조금 더 크게
        overlay ? "aspect-[3/4] sm:aspect-video" : "aspect-[4/5] sm:aspect-video"
      )}
    >
      {/* 영상이 없을 때 썸네일을 흐리게 깔아 둔다 */}
      {detail.thumbnailUrl && !playing ? (
        <Image
          src={detail.thumbnailUrl}
          alt=""
          fill
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="scale-110 object-cover opacity-30 blur-md"
        />
      ) : null}
      <video
        ref={videoRef}
        muted
        playsInline
        controls={phase === "ended"}
        aria-label={phase === "ended" ? "다시보기" : "송출 미리보기"}
        className={cn(
          "absolute inset-0 size-full object-contain transition-opacity",
          playing ? "opacity-100" : "opacity-0"
        )}
      />

      {!playing ? (
        <StageEmpty phase={phase} preflight={preflight} hasSource={Boolean(src)} />
      ) : null}

      {/* 왼쪽 위: 상태 · 시청자 · 공지 */}
      <div className="pointer-events-none absolute top-3 left-3 flex max-w-[calc(100%-1.5rem)] flex-wrap items-center gap-1.5 sm:top-4 sm:left-4">
        <span
          className={cn(
            "inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 font-mono text-[11px] font-bold tracking-wide",
            phase === "onAir" && "bg-danger text-white",
            phase === "prepare" && "bg-white/15 text-white backdrop-blur",
            phase === "ended" && "bg-white/15 text-white/80 backdrop-blur"
          )}
        >
          <span
            className={cn(
              "size-1.5 rounded-full",
              phase === "onAir" ? "animate-pulse bg-white" : "bg-accent",
              phase === "ended" && "bg-white/50"
            )}
            aria-hidden="true"
          />
          {phase === "onAir" ? "ON AIR" : phase === "prepare" ? "LIVE READY" : "ENDED"}
        </span>
        {phase === "onAir" ? (
          <>
            <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-black/45 px-2.5 text-[11px] font-semibold text-white backdrop-blur">
              <DashboardIcon name="eye" size={12} />
              {(detail.viewerCount ?? 0).toLocaleString("ko-KR")}명 시청 중
            </span>
            {detail.startedAt ? (
              <span className="inline-flex h-7 items-center rounded-full bg-black/45 px-2.5 font-mono text-[11px] text-white backdrop-blur">
                {minutesLabel(now - Date.parse(detail.startedAt))}째
              </span>
            ) : null}
          </>
        ) : null}
        {!chatEnabled ? (
          <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-black/45 px-2.5 text-[11px] text-white/80 backdrop-blur">
            <DashboardIcon name="chat" size={12} />
            채팅 꺼짐
          </span>
        ) : null}
      </div>

      {overlay ? (
        <>
          <button
            type="button"
            onClick={() => setChatShown((shown) => !shown)}
            aria-pressed={chatShown}
            className="absolute top-3 right-3 z-10 inline-flex h-7 items-center gap-1.5 rounded-full bg-black/45 px-2.5 text-[11px] font-semibold text-white backdrop-blur hover:bg-black/60 sm:top-4 sm:right-4"
          >
            <DashboardIcon name="chat" size={12} />
            {chatShown ? "채팅 숨기기" : "채팅 보기"}
          </button>
          {chatShown ? (
            <div className="pointer-events-none absolute inset-x-3 bottom-3 h-[52%] sm:inset-x-auto sm:top-14 sm:right-4 sm:bottom-4 sm:h-auto sm:w-[min(23rem,40%)]">
              <LiveStageChat chat={chat} chatEnabled={chatEnabled} />
            </div>
          ) : null}
        </>
      ) : null}

      {detail.notice ? (
        <p
          className={cn(
            "pointer-events-none absolute flex items-center gap-2 rounded-xl bg-black/50 px-3 py-2 text-xs text-white backdrop-blur",
            overlay && chatShown
              ? // 채팅이 아래·오른쪽을 차지하면 공지는 위쪽으로
                "top-12 right-3 left-3 sm:top-14 sm:right-auto sm:left-4 sm:max-w-[calc(60%-2.5rem)]"
              : "right-3 bottom-3 left-3 sm:right-auto sm:bottom-4 sm:left-4 sm:max-w-[60%]"
          )}
        >
          <DashboardIcon name="bell" size={13} className="shrink-0 text-accent" />
          <span className="truncate">{detail.notice.content}</span>
        </p>
      ) : null}
    </div>
  );
}

function StageEmpty({
  phase,
  preflight,
  hasSource,
}: {
  phase: StudioPhase;
  preflight: SellerLivePreflight | null;
  hasSource: boolean;
}) {
  let title = "OBS 송출을 기다리는 중이에요";
  let text =
    "OBS 에 송출 서버 주소와 스트림 키를 넣고 [방송 시작] 을 누르면 1분 정도 뒤 여기에 미리보기가 나와요.";
  if (hasSource) {
    title = "영상을 불러오는 중이에요";
    text =
      phase === "prepare"
        ? "미리보기는 송출보다 1분 정도 늦게 나타날 수 있어요. 잠시만 기다려 주세요."
        : "잠시만 기다려 주세요.";
  } else if (phase === "ended") {
    title = "방송이 끝났어요";
    text = "다시보기 영상이 준비되면 여기서 볼 수 있어요.";
  } else if (phase === "onAir") {
    title = "송출 신호가 끊겼어요";
    text = "OBS 연결 상태를 확인해 주세요. 다시 붙으면 자동으로 이어져요.";
  } else if (preflight?.ingestConnected) {
    title = "송출이 연결됐어요";
    text = "미리보기를 준비하고 있어요. 1분 정도 걸릴 수 있어요.";
  }
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
      <span
        className={cn(
          "grid size-14 place-items-center rounded-full bg-white/10 text-white/80",
          phase !== "ended" && !preflight?.ingestConnected && "animate-pulse"
        )}
      >
        <DashboardIcon name={phase === "ended" ? "video" : "signal"} size={24} />
      </span>
      <p className="text-sm font-semibold text-white">{title}</p>
      <p className="max-w-sm text-xs leading-relaxed text-white/60">{text}</p>
    </div>
  );
}
