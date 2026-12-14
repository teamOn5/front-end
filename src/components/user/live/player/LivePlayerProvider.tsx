"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import {
  enterLiveAction,
  heartbeatLiveAction,
  leaveLiveAction,
  refreshLiveAction,
} from "@/actions/live/liveActions";
import { liveDeviceId } from "@/lib/live/liveDevice";
import { isOnAir, isWaiting, LIVE_REFRESH_MS, type LiveStage } from "@/lib/live/liveRules";
import { isCanceled, type LiveDetail } from "@/service/live/detail/liveDetailPort";

import { LivePipFrame } from "./LivePipFrame";
import { LiveVideoSurface } from "./LiveVideoSurface";
import { useHlsVideo, type VideoState } from "./useHlsVideo";

export type LivePlayerMode = "full" | "pip";

/** 서버는 60초 동안 하트비트가 없으면 시청 세션을 끝낸다 */
const HEARTBEAT_MS = 30_000;

type LivePlayerContextValue = {
  /** 지금 보고 있는 라이브 (없으면 null) */
  detail: LiveDetail | null;
  /** 화면이 보여 줄 상태 (방송 상태 + 영상 연결 상태) */
  stage: LiveStage | null;
  /** 상세 화면 안에 붙어 있으면 full, 오른쪽 아래 작은 화면이면 pip */
  mode: LivePlayerMode;
  /** 상세 화면이 부른다. 같은 라이브면 내용만 바꾸고, 다른 라이브면 교체한다 */
  open: (detail: LiveDetail) => void;
  /** PIP 닫기 (사용자가 직접 닫을 때만) */
  close: () => void;
  /** 상세 다시 읽기 */
  refresh: () => Promise<void>;
  /** 끊긴 영상 다시 붙기 + 상세 다시 읽기 */
  reconnect: () => void;
  /** 상세 화면의 영상 자리 등록 (null = 자리 없음) */
  registerSlot: (liveId: string, element: HTMLElement | null) => void;
  /** 앱 공용 <video> */
  videoRef: React.RefObject<HTMLVideoElement | null>;
  video: {
    state: VideoState;
    quality: string | null;
    needsUnmute: boolean;
    unmute: () => void;
    replaying: boolean;
    setReplaying: (value: boolean) => void;
  };
};

const LivePlayerContext = createContext<LivePlayerContextValue | null>(null);

export function useLivePlayer() {
  const context = useContext(LivePlayerContext);
  if (!context) throw new Error("LivePlayerProvider 안에서만 쓸 수 있어요.");
  return context;
}

function stageOf(
  detail: LiveDetail | null,
  video: VideoState,
  replaying: boolean
): LiveStage | null {
  if (!detail) return null;
  if (isCanceled(detail)) return "canceled";
  if (isWaiting(detail.status)) return "waiting";
  if (detail.status === "TERMINATED") return replaying ? "live" : "ended";
  if (video === "playing") return "live";
  // PAUSED 여도 영상이 들어오면 위에서 보여 준다. 안 들어올 때만 끊김 화면
  if (detail.status === "PAUSED" || video === "error") return "disconnected";
  return "connecting";
}

/**
 * 라이브 영상 하나를 앱 전체에서 같이 쓴다 (루트 레이아웃에 둔다).
 *
 * 왜 이렇게 하나: 다른 화면으로 가도 라이브가 끊기지 않고 오른쪽 아래(PIP)에서 이어져야 한다.
 * 페이지 안에 <video> 를 두면 이동할 때마다 지워지고 다시 불러온다.
 * 그래서 <video> 는 여기서 한 번만 만들고(portal → host 요소), host 요소를
 * 상세 화면의 "영상 자리" 또는 PIP 카드 안으로 옮겨 붙인다. 옮겨도 재생이 끊기지 않는다.
 *
 * 화면 이동 중 자리가 사라지는 순간에는 숨은 주차 칸(parking)으로 먼저 옮겨서 문서에서 빠지지 않게 한다.
 */
export function LivePlayerProvider({ children }: { children: ReactNode }) {
  const [detail, setDetail] = useState<LiveDetail | null>(null);
  const [slot, setSlot] = useState<{ liveId: string; element: HTMLElement } | null>(null);
  const [pipMount, setPipMount] = useState<HTMLElement | null>(null);
  // portal 이 들어갈 host 요소. 브라우저에서 한 번만 만든다 (서버에서는 null).
  // 처음 그릴 때는 detail 이 없어서 portal 을 그리지 않으므로 서버·브라우저 결과가 같다.
  const [host] = useState<HTMLElement | null>(() => {
    if (typeof document === "undefined") return null;
    const element = document.createElement("div");
    element.className = "absolute inset-0";
    return element;
  });
  const [replaying, setReplaying] = useState(false);
  const parkingRef = useRef<HTMLDivElement | null>(null);
  const liveIdRef = useRef<string | null>(null);

  const playbackSrc = useMemo(() => {
    if (!detail || isCanceled(detail)) return null;
    if (detail.status === "TERMINATED") return replaying ? (detail.replay?.videoUrl ?? null) : null;
    // 송출이 다시 들어와도 상태가 PAUSED 로 남는 방송이 있어, 방송 중이면 영상을 붙여 본다
    return isOnAir(detail.status) ? detail.playbackUrl : null;
  }, [detail, replaying]);

  const hls = useHlsVideo(playbackSrc);

  const slotActive = Boolean(detail && slot && slot.liveId === detail.liveId);
  const mode: LivePlayerMode = slotActive ? "full" : "pip";

  // host 를 붙일 곳: 상세 화면 자리 > PIP 카드 > 주차 칸
  useLayoutEffect(() => {
    if (!host) return;
    const target = (slotActive ? slot?.element : null) ?? pipMount ?? parkingRef.current;
    if (target && host.parentElement !== target) target.appendChild(host);
  }, [host, slot, slotActive, pipMount]);

  const park = useCallback(() => {
    if (host && parkingRef.current && host.parentElement !== parkingRef.current) {
      parkingRef.current.appendChild(host);
    }
  }, [host]);

  const registerSlot = useCallback(
    (liveId: string, element: HTMLElement | null) => {
      if (element) {
        setSlot({ liveId, element });
        return;
      }
      // 자리가 곧 지워진다 → 영상이 문서에서 빠지지 않게 먼저 주차
      park();
      setSlot((current) => (current?.liveId === liveId ? null : current));
    },
    [park]
  );

  const open = useCallback((next: LiveDetail) => {
    const previous = liveIdRef.current;
    if (previous !== next.liveId) {
      liveIdRef.current = next.liveId;
      setReplaying(false);
    }
    setDetail(next);
  }, []);

  const close = useCallback(() => {
    liveIdRef.current = null;
    setReplaying(false);
    setDetail(null);
  }, []);

  const refresh = useCallback(async () => {
    const liveId = liveIdRef.current;
    if (!liveId) return;
    const result = await refreshLiveAction(liveId);
    // 그사이 다른 라이브로 바뀌었으면 버린다
    if (result.ok && liveIdRef.current === liveId) setDetail(result.data);
  }, []);

  const { retry } = hls;
  const reconnect = useCallback(() => {
    retry();
    void refresh();
  }, [retry, refresh]);

  // 끝나지 않은 라이브는 주기적으로 다시 읽는다 (소켓 LIVE-31 이 생기면 바꾼다)
  const live = detail && !isCanceled(detail) && detail.status !== "TERMINATED";
  useEffect(() => {
    if (!live) return;
    const timer = setInterval(() => void refresh(), LIVE_REFRESH_MS);
    return () => clearInterval(timer);
  }, [live, refresh]);

  // 시청 세션: 방송 중인 라이브만 입장하고, 하트비트를 보내고, 벗어나면 퇴장한다 (창을 닫을 때 포함)
  const sessionLiveId =
    detail && !isCanceled(detail) && isOnAir(detail.status) ? detail.liveId : null;
  useEffect(() => {
    if (!sessionLiveId) return;
    const deviceId = liveDeviceId();
    void enterLiveAction(sessionLiveId, deviceId);
    const timer = setInterval(
      () => void heartbeatLiveAction(sessionLiveId, deviceId),
      HEARTBEAT_MS
    );
    const onHide = () => void leaveLiveAction(sessionLiveId, deviceId);
    window.addEventListener("pagehide", onHide);
    return () => {
      clearInterval(timer);
      window.removeEventListener("pagehide", onHide);
      void leaveLiveAction(sessionLiveId, deviceId);
    };
  }, [sessionLiveId]);

  const { videoRef, state, quality, needsUnmute, setNeedsUnmute } = hls;
  const unmute = useCallback(() => {
    if (videoRef.current) videoRef.current.muted = false;
    setNeedsUnmute(false);
  }, [videoRef, setNeedsUnmute]);

  const stage = stageOf(detail, state, replaying);

  const value = useMemo<LivePlayerContextValue>(
    () => ({
      detail,
      stage,
      mode,
      open,
      close,
      refresh,
      reconnect,
      registerSlot,
      videoRef,
      video: { state, quality, needsUnmute, unmute, replaying, setReplaying },
    }),
    [
      detail,
      stage,
      mode,
      open,
      close,
      refresh,
      reconnect,
      registerSlot,
      videoRef,
      state,
      quality,
      needsUnmute,
      unmute,
      replaying,
    ]
  );

  return (
    <LivePlayerContext.Provider value={value}>
      {children}
      <div
        ref={parkingRef}
        aria-hidden="true"
        className="pointer-events-none fixed -left-[200vw] top-0 h-36 w-64 overflow-hidden"
      />
      {detail && !slotActive ? <LivePipFrame onMount={setPipMount} /> : null}
      {host && detail ? createPortal(<LiveVideoSurface />, host) : null}
    </LivePlayerContext.Provider>
  );
}
