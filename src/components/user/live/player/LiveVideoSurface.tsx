"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { MediaImage } from "@/components/shared/media/MediaImage";
import { cn } from "@/lib/cn";
import { won } from "@/lib/live/liveRules";
import { isCanceled, type LiveDetailBody } from "@/service/live/detail/liveDetailPort";

import { LiveIcon } from "../LiveIcon";
import { useLivePlayer, type LivePlayerMode } from "./LivePlayerProvider";
import {
  CanceledScreen,
  ConnectingScreen,
  DisconnectedScreen,
  EndedScreen,
  WaitingScreen,
} from "./LiveStageScreens";

/**
 * 라이브 영상 + 영상 위 표시. 상세 화면(full)과 PIP(pip) 어디에 붙어 있든 같은 <video> 를 쓴다.
 */
export function LiveVideoSurface() {
  const { detail, stage, mode, video, videoRef, reconnect } = useLivePlayer();
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.7);

  useEffect(() => {
    const target = videoRef.current;
    if (!target) return;
    target.volume = 0.7;
    const sync = () => {
      setPaused(target.paused);
      setMuted(target.muted);
      setVolume(target.volume);
    };
    target.addEventListener("play", sync);
    target.addEventListener("pause", sync);
    target.addEventListener("volumechange", sync);
    return () => {
      target.removeEventListener("play", sync);
      target.removeEventListener("pause", sync);
      target.removeEventListener("volumechange", sync);
    };
  }, [videoRef]);

  if (!detail) return null;
  const body = isCanceled(detail) ? null : detail;
  const showVideo = stage === "live" || stage === "connecting";

  const togglePlay = () => {
    const target = videoRef.current;
    if (!target) return;
    if (target.paused) void target.play();
    else target.pause();
  };
  const toggleMute = () => {
    const target = videoRef.current;
    if (!target) return;
    target.muted = !target.muted;
    if (!target.muted) video.unmute();
  };
  const changeVolume = (value: number) => {
    const target = videoRef.current;
    if (!target) return;
    target.volume = value;
    target.muted = value === 0;
    if (value > 0) video.unmute();
  };
  const fullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void rootRef.current?.requestFullscreen?.();
  };
  const nativePip = () => {
    const target = videoRef.current;
    if (!target || !document.pictureInPictureEnabled) return;
    if (document.pictureInPictureElement) void document.exitPictureInPicture();
    else void target.requestPictureInPicture().catch(() => undefined);
  };

  return (
    <div
      ref={rootRef}
      className={cn(
        "group/live absolute inset-0 overflow-hidden bg-primary-deep text-white",
        mode === "full" && "rounded-2xl"
      )}
    >
      {/* 방송 전·후에는 썸네일을 흐리게 깔아 둔다 */}
      {body?.thumbnailUrl && !showVideo ? (
        <MediaImage
          src={body.thumbnailUrl}
          alt=""
          sizes={mode === "full" ? "(min-width: 1024px) 60vw, 100vw" : "360px"}
          className="scale-105 opacity-60 blur-[2px]"
        />
      ) : null}

      <video
        ref={videoRef}
        playsInline
        className={cn("absolute inset-0 size-full object-cover", !showVideo && "invisible")}
        onClick={
          mode === "pip"
            ? () => router.push(`/lives/${encodeURIComponent(detail.liveId)}`)
            : togglePlay
        }
      />

      {stage === "connecting" ? <ConnectingScreen mode={mode} /> : null}
      {stage === "waiting" && body ? <WaitingScreen mode={mode} detail={body} /> : null}
      {stage === "disconnected" ? <DisconnectedScreen mode={mode} onRetry={reconnect} /> : null}
      {stage === "ended" && body ? (
        <EndedScreen mode={mode} detail={body} onReplay={() => video.setReplaying(true)} />
      ) : null}
      {stage === "canceled" ? <CanceledScreen mode={mode} /> : null}

      {body ? <TopBadges mode={mode} detail={body} /> : null}

      {mode === "full" && stage === "live" && body && !video.replaying ? <HeartBurst /> : null}

      {video.needsUnmute && stage === "live" ? (
        <button
          type="button"
          onClick={toggleMute}
          className={cn(
            "absolute left-1/2 z-20 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1.5 text-xs font-semibold backdrop-blur",
            mode === "full" ? "top-1/2" : "top-[45%]"
          )}
        >
          <LiveIcon name="volumeOff" size={14} className="mr-1 inline" />
          눌러서 소리 켜기
        </button>
      ) : null}

      {stage === "live" || stage === "connecting" ? (
        <div
          className={cn(
            "absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/70 to-transparent",
            mode === "full" ? "px-3 pt-8 pb-2.5 sm:px-4 sm:pb-3" : "px-2.5 pt-6 pb-1.5"
          )}
        >
          <div className="h-1 overflow-hidden rounded-full bg-white/25">
            <div className="h-full w-full rounded-full bg-danger" />
          </div>
          <div
            className={cn("flex items-center gap-2", mode === "full" ? "mt-2 sm:gap-3" : "mt-1")}
          >
            <button
              type="button"
              onClick={togglePlay}
              aria-label={paused ? "재생" : "일시정지"}
              className="grid size-8 place-items-center rounded hover:bg-white/10"
            >
              <LiveIcon name={paused ? "play" : "pause"} size={mode === "full" ? 18 : 15} />
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "소리 켜기" : "소리 끄기"}
              className="grid size-8 place-items-center rounded hover:bg-white/10"
            >
              <LiveIcon name={muted ? "volumeOff" : "volume"} size={mode === "full" ? 18 : 15} />
            </button>
            {mode === "full" ? (
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(event) => changeVolume(Number(event.target.value))}
                aria-label="음량"
                className="hidden h-1 w-16 cursor-pointer accent-accent-soft sm:block"
              />
            ) : null}
            <span className="inline-flex min-w-0 items-center gap-1.5 truncate font-mono text-[11px] sm:text-xs">
              <span
                className={cn(
                  "size-1.5 shrink-0 rounded-full",
                  video.replaying ? "bg-accent-soft" : "bg-danger"
                )}
              />
              {video.replaying ? "다시보기" : mode === "full" ? "실시간 라이브 송출 중" : "실시간"}
              {mode === "pip" && video.quality ? (
                <span className="text-white/70">{video.quality}</span>
              ) : null}
            </span>
            <span className="ml-auto flex items-center gap-1">
              {mode === "full" && video.quality ? (
                <span className="hidden font-mono text-xs text-white/85 sm:inline">
                  {video.quality}
                </span>
              ) : null}
              {mode === "full" ? (
                <button
                  type="button"
                  onClick={nativePip}
                  aria-label="화면 속 화면"
                  className="grid size-8 place-items-center rounded hover:bg-white/10"
                >
                  <LiveIcon name="pip" size={18} />
                </button>
              ) : null}
              <button
                type="button"
                onClick={
                  mode === "full"
                    ? fullscreen
                    : () => router.push(`/lives/${encodeURIComponent(detail.liveId)}`)
                }
                aria-label={mode === "full" ? "전체 화면" : "라이브 크게 보기"}
                className="grid size-8 place-items-center rounded hover:bg-white/10"
              >
                <LiveIcon name="fullscreen" size={mode === "full" ? 18 : 15} />
              </button>
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function TopBadges({ mode, detail }: { mode: LivePlayerMode; detail: LiveDetailBody }) {
  const { stage, video } = useLivePlayer();
  const onAir = stage === "live" || stage === "connecting" || stage === "disconnected";
  const ended = stage === "ended" || video.replaying;
  if (!onAir && !ended) return null;
  return (
    <div
      className={cn(
        "absolute inset-x-0 top-0 z-20 flex flex-col gap-2",
        mode === "full" ? "p-3 sm:p-4" : "p-2"
      )}
    >
      <div className="flex items-center gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold tracking-wide",
            mode === "full" ? "text-xs" : "text-[10px]",
            ended ? "bg-black/50" : "bg-danger"
          )}
        >
          <span className={cn("size-1.5 rounded-full", ended ? "bg-danger" : "bg-white")} />
          {ended ? "ENDED" : "LIVE"}
        </span>
        {detail.viewerCount !== null ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1 font-mono backdrop-blur",
              mode === "full" ? "text-xs sm:text-sm" : "text-[10px]"
            )}
          >
            <LiveIcon name="eye" size={mode === "full" ? 15 : 12} />
            {won(detail.viewerCount)}명
          </span>
        ) : null}
        {mode === "full" && video.quality ? (
          <span className="ml-auto hidden rounded-full bg-black/45 px-2.5 py-1 font-mono text-xs backdrop-blur md:inline">
            {video.quality}
          </span>
        ) : null}
      </div>
      {detail.notice?.content && !ended ? (
        <p
          className={cn(
            "flex min-w-0 items-center gap-2 self-start rounded-full bg-black/45 backdrop-blur",
            mode === "full"
              ? "max-w-full px-3 py-1.5 text-xs sm:max-w-[80%] sm:text-[13px]"
              : "max-w-full px-2 py-1 text-[10px]"
          )}
        >
          <LiveIcon name="megaphone" size={mode === "full" ? 15 : 12} className="shrink-0" />
          <span className="truncate">&ldquo;{detail.notice.content}&rdquo;</span>
        </p>
      ) : null}
    </div>
  );
}

type Heart = {
  id: number;
  /** 그라데이션 두 색 */
  from: string;
  to: string;
  /** 그라데이션 방향 (도) */
  angle: number;
  size: number;
  /** 출발 위치 (하트 영역 폭의 %, 아래에서 띄운 px) */
  startX: number;
  startY: number;
  /** 올라가며 좌우로 흔들리는 위치 4곳 (px) */
  sway: [number, number, number, number];
  /** 올라가며 기울어지는 각도 4곳 (도) */
  tilt: [number, number, number, number];
  /** 올라가며 커졌다 작아지는 크기 4곳 */
  pulse: [number, number, number, number];
  /** 올라가는 높이 (하트 영역 높이의 비율) */
  rise: number;
  duration: number;
  /** 최대 불투명도 (조금씩 투명한 하트도 섞인다) */
  peak: number;
};

let heartSeq = 0;
const between = (min: number, max: number) => min + Math.random() * (max - min);
const pick = () => (Math.random() < 0.5 ? -1 : 1);

/** 작은 하트가 더 자주, 큰 하트는 가끔 나오게 크기를 고른다 (14~78px) */
function heartSize() {
  const roll = Math.random();
  if (roll < 0.45) return Math.round(between(14, 30));
  if (roll < 0.85) return Math.round(between(30, 52));
  return Math.round(between(52, 78));
}

function createHeart(): Heart {
  // 색상환 전체에서 한 색을 고르고, 옆 색(±30~110°)으로 그라데이션을 만든다
  const hue = between(0, 360);
  const nextHue = (hue + pick() * between(30, 110) + 360) % 360;
  const color = (h: number) =>
    `hsl(${Math.round(h)} ${Math.round(between(75, 100))}% ${Math.round(between(55, 74))}%)`;
  const swing = between(20, 90);
  const lean = between(10, 45);
  return {
    id: ++heartSeq,
    from: color(hue),
    to: color(nextHue),
    angle: Math.round(between(0, 360)),
    size: heartSize(),
    startX: between(8, 92),
    startY: between(0, 40),
    sway: [
      pick() * between(5, swing * 0.5),
      pick() * between(swing * 0.4, swing),
      pick() * between(swing * 0.3, swing * 1.2),
      pick() * between(swing * 0.5, swing * 1.5),
    ],
    tilt: [
      pick() * between(5, lean),
      pick() * between(0, lean),
      pick() * between(5, lean),
      pick() * between(0, lean * 1.3),
    ],
    pulse: [between(1, 1.25), between(0.85, 1.05), between(0.95, 1.2), between(0.7, 1)],
    rise: between(0.4, 1),
    duration: Math.round(between(2200, 4400)),
    peak: between(0.75, 1),
  };
}

/**
 * 좋아요 하트 (좋아요 API 가 없어 화면에서만 띄운다).
 * 누를 때마다 그라데이션 색·크기·출발 위치·흔들림·기울기·높이·속도가 다 다른 하트가
 * 흐릿하게 나타났다가 흔들리며 올라가 흐릿하게 사라진다. 개수 제한 없음.
 */
function HeartBurst() {
  const [hearts, setHearts] = useState<Heart[]>([]);
  const add = () => setHearts((list) => [...list, createHeart()]);
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 bottom-14 z-20 w-3/5 overflow-hidden"
      >
        {hearts.map((heart) => (
          <FloatingHeart
            key={heart.id}
            heart={heart}
            onDone={() => setHearts((list) => list.filter((value) => value.id !== heart.id))}
          />
        ))}
      </div>
      <button
        type="button"
        onClick={add}
        aria-label="좋아요"
        className="absolute right-3 bottom-16 z-20 grid size-12 place-items-center rounded-full bg-white/90 text-danger shadow-md transition-transform hover:scale-105 active:scale-90 sm:right-4 sm:size-14"
      >
        <LiveIcon name="heart" size={26} fill="currentColor" />
      </button>
    </>
  );
}

function FloatingHeart({ heart, onDone }: { heart: Heart; onDone: () => void }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const doneRef = useRef(onDone);
  useEffect(() => {
    doneRef.current = onDone;
  });
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const height = (element.parentElement?.clientHeight ?? 200) * heart.rise;
    const [x1, x2, x3, x4] = heart.sway;
    const [r1, r2, r3, r4] = heart.tilt;
    const [s1, s2, s3, s4] = heart.pulse;
    const frame = (
      x: number,
      y: number,
      scale: number,
      turn: number,
      opacity: number,
      blur: number,
      offset?: number
    ) => ({
      transform: `translate(${x}px, ${-y}px) scale(${scale}) rotate(${turn}deg)`,
      opacity,
      filter: `blur(${blur}px)`,
      easing: "ease-in-out",
      ...(offset === undefined ? {} : { offset }),
    });
    const peak = heart.peak;
    const animation = element.animate(
      [
        // 흐릿하고 작게 나타나서
        frame(0, 0, 0.2, r1 * 0.5, 0, 6),
        frame(x1, height * 0.12, s1, r1, peak, 0, 0.16),
        // 좌우로 흔들리며 올라가고
        frame(x2, height * 0.4, s2, r2, peak, 0, 0.42),
        frame(x3, height * 0.7, s3, r3, peak * 0.8, 0.5, 0.7),
        // 흐릿해지며 사라진다
        frame(x4, height, s4, r4, 0, 5),
      ],
      { duration: heart.duration, easing: "linear", fill: "forwards" }
    );
    animation.onfinish = () => doneRef.current();
    return () => animation.cancel();
  }, [heart]);
  const gradientId = `live-heart-${heart.id}`;
  return (
    <span
      ref={ref}
      className="absolute opacity-0 drop-shadow-[0_3px_8px_rgba(0,0,0,0.25)] will-change-transform"
      style={{ left: `${heart.startX}%`, bottom: heart.startY, marginLeft: -heart.size / 2 }}
    >
      <svg width={heart.size} height={heart.size} viewBox="0 0 24 24" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} gradientTransform={`rotate(${heart.angle} 0.5 0.5)`}>
            <stop offset="0%" stopColor={heart.from} />
            <stop offset="100%" stopColor={heart.to} />
          </linearGradient>
        </defs>
        <path
          d="M12 20.5s-8.2-4.8-8.2-11A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.2 2.9c0 6.2-8.2 11-8.2 11Z"
          fill={`url(#${gradientId})`}
        />
        <ellipse
          cx="8.4"
          cy="9.6"
          rx="1.6"
          ry="1"
          fill="white"
          opacity="0.45"
          transform="rotate(-35 8.4 9.6)"
        />
      </svg>
    </span>
  );
}
