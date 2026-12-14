"use client";

import type Hls from "hls.js";
import { useCallback, useEffect, useRef, useState } from "react";

/** 영상 연결 상태: 없음 / 불러오는 중 / 재생 중 / 끊김 */
export type VideoState = "idle" | "loading" | "playing" | "error";

/** 끊겼을 때 스스로 다시 붙어 보는 간격 */
const RETRY_MS = 4000;

/**
 * HLS(.m3u8) 재생. hls.js (필요할 때만 불러온다), 못 쓰는 브라우저는 기본 플레이어.
 * src 가 바뀌면 이전 연결을 끊고 새로 붙는다. src 가 null 이면 멈춘다.
 * 자동 재생이 소리 때문에 막히면 음소거로 다시 틀고 needsUnmute 를 켠다.
 */
export function useHlsVideo(src: string | null) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [state, setState] = useState<VideoState>("idle");
  const [quality, setQuality] = useState<string | null>(null);
  const [needsUnmute, setNeedsUnmute] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) {
      setState("idle");
      setQuality(null);
      return;
    }
    let cancelled = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    setState("loading");

    const play = async () => {
      try {
        await video.play();
      } catch {
        // 소리 있는 자동 재생이 막힌 경우 → 음소거로 다시
        if (cancelled) return;
        video.muted = true;
        setNeedsUnmute(true);
        await video.play().catch(() => undefined);
      }
    };

    const onPlaying = () => setState("playing");
    const onWaiting = () => setState((value) => (value === "playing" ? "loading" : value));
    video.addEventListener("playing", onPlaying);
    video.addEventListener("waiting", onWaiting);

    const scheduleRetry = () => {
      setState("error");
      retryTimer = setTimeout(() => {
        if (!cancelled) setAttempt((value) => value + 1);
      }, RETRY_MS);
    };

    const playNative = () => {
      video.src = src;
      video.addEventListener("error", scheduleRetry, { once: true });
      void play();
    };

    // hls.js 를 먼저 쓴다. 크롬의 기본 HLS 재생은 우리 영상 서버(nginx-rtmp) 조각을 못 여는 경우가 있다.
    // hls.js 를 못 쓰는 곳(iOS 사파리 등)만 기본 플레이어로 튼다
    void import("hls.js").then(({ default: HlsClass }) => {
      if (cancelled) return;
      if (!HlsClass.isSupported()) {
        if (video.canPlayType("application/vnd.apple.mpegurl")) playNative();
        else setState("error");
        return;
      }
      const hls = new HlsClass({ lowLatencyMode: true, backBufferLength: 30 });
      hlsRef.current = hls;
      hls.on(HlsClass.Events.MANIFEST_PARSED, () => void play());
      hls.on(HlsClass.Events.LEVEL_SWITCHED, (_, data) => {
        const level = hls.levels[data.level];
        if (!level?.height) return setQuality(null);
        const fps = Math.round(Number(level.frameRate || level.attrs?.["FRAME-RATE"] || 0));
        setQuality(`${level.height}p${fps ? ` ${fps}fps` : ""}`);
      });
      hls.on(HlsClass.Events.ERROR, (_, data) => {
        if (!data.fatal) return;
        if (data.type === HlsClass.ErrorTypes.MEDIA_ERROR) {
          hls.recoverMediaError();
          return;
        }
        hls.destroy();
        hlsRef.current = null;
        scheduleRetry();
      });
      hls.loadSource(src);
      hls.attachMedia(video);
    });

    return () => {
      cancelled = true;
      if (retryTimer) clearTimeout(retryTimer);
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("waiting", onWaiting);
      video.removeEventListener("error", scheduleRetry);
      hlsRef.current?.destroy();
      hlsRef.current = null;
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [src, attempt]);

  return { videoRef, state, quality, needsUnmute, setNeedsUnmute, retry };
}
