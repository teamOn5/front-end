"use client";

import Link from "next/link";

import { cn } from "@/lib/cn";
import { LIVE_END_MESSAGE, remaining } from "@/lib/live/liveRules";
import type { LiveDetailBody } from "@/service/live/detail/liveDetailPort";

import { LiveIcon } from "../LiveIcon";
import { useNow } from "../useNow";
import type { LivePlayerMode } from "./LivePlayerProvider";

/** 영상 위를 덮는 진초록 화면 (진입중·대기·끊김·종료·취소 공통 틀) */
function StageFrame({
  mode,
  children,
  className,
}: {
  mode: LivePlayerMode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "absolute inset-0 z-10 flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,rgba(29,77,52,0.88),rgba(10,32,21,0.96))] text-center text-white backdrop-blur-sm",
        mode === "full" ? "gap-2 px-4 pt-8 sm:gap-4 sm:px-6 sm:pt-10" : "gap-1.5 px-3",
        className
      )}
    >
      {children}
    </div>
  );
}

function Title({ mode, children }: { mode: LivePlayerMode; children: React.ReactNode }) {
  return (
    <p
      className={cn(
        "font-medium tracking-tight",
        mode === "full" ? "text-2xl sm:text-[32px]" : "text-sm"
      )}
    >
      {children}
    </p>
  );
}

function Body({ mode, children }: { mode: LivePlayerMode; children: React.ReactNode }) {
  if (mode === "pip") return null;
  return (
    <p className="hidden max-w-md text-xs leading-6 text-white/75 sm:block sm:text-sm">
      {children}
    </p>
  );
}

function Spinner({ mode }: { mode: LivePlayerMode }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block animate-spin rounded-full border-accent-soft/30 border-t-accent-soft",
        mode === "full" ? "size-12 border-4" : "size-6 border-2"
      )}
    />
  );
}

const ghostButton =
  "inline-flex h-11 min-w-36 items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-5 text-sm font-medium text-white transition-colors hover:bg-white/20";
const solidButton =
  "inline-flex h-11 min-w-36 items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-primary transition-colors hover:bg-tertiary";

export function ConnectingScreen({ mode }: { mode: LivePlayerMode }) {
  return (
    <StageFrame mode={mode}>
      <Title mode={mode}>라이브 진입중</Title>
      <Spinner mode={mode} />
      {mode === "full" ? (
        <p className="text-sm text-white/85">
          라이브에 진입하고 있습니다.
          <span className="mt-1 block font-mono text-xs text-white/55">
            네트워크 싱크 최적화 중...
          </span>
        </p>
      ) : null}
    </StageFrame>
  );
}

/** 방송 대기: 예정 시각까지 남은 시간 (live-service 의 scheduledStartAt 기준) */
export function WaitingScreen({ mode, detail }: { mode: LivePlayerMode; detail: LiveDetailBody }) {
  const now = useNow();
  const left = remaining(detail.scheduledStartAt, now);
  const pad = (value: number) => String(value).padStart(2, "0");
  const started = left.total === 0;
  return (
    <StageFrame mode={mode}>
      <Title mode={mode}>{started ? "곧 방송이 시작돼요" : "방송 시작 전"}</Title>
      {started ? (
        <Spinner mode={mode} />
      ) : (
        <p
          className={cn(
            "font-mono font-semibold text-accent-soft",
            mode === "full" ? "text-3xl sm:text-4xl" : "text-base"
          )}
          aria-live="off"
        >
          {left.days > 0 ? `${left.days}일 ` : ""}
          {pad(left.hours)}:{pad(left.minutes)}:{pad(left.seconds)}
        </p>
      )}
      <Body mode={mode}>
        {started
          ? "판매자가 송출을 준비하고 있습니다. 잠시만 기다려 주세요."
          : `방송 시작까지 ${left.days > 0 ? `${left.days}일 ` : ""}${left.hours > 0 ? `${left.hours}시간 ` : ""}${left.minutes}분 남았습니다. 알림 예약을 하면 시작할 때 알려 드려요.`}
      </Body>
    </StageFrame>
  );
}

export function DisconnectedScreen({
  mode,
  onRetry,
}: {
  mode: LivePlayerMode;
  onRetry: () => void;
}) {
  return (
    <StageFrame mode={mode}>
      <Spinner mode={mode} />
      <Title mode={mode}>라이브 접속 끊어짐</Title>
      <Body mode={mode}>
        예기치 않은 네트워크 지연으로 라이브 재연결을 시도하고 있습니다.
        <br />
        잠시만 기다려 주시거나 아래 버튼을 눌러주세요.
      </Body>
      {mode === "full" ? (
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={onRetry} className={solidButton}>
            <LiveIcon name="refresh" size={16} />
            새로고침
          </button>
          <Link href="/" className={ghostButton}>
            홈으로 이동하기
          </Link>
        </div>
      ) : null}
    </StageFrame>
  );
}

export function EndedScreen({
  mode,
  detail,
  onReplay,
}: {
  mode: LivePlayerMode;
  detail: LiveDetailBody;
  onReplay: () => void;
}) {
  const replayReady = detail.replay?.status === "READY" && Boolean(detail.replay.videoUrl);
  return (
    <StageFrame mode={mode}>
      <span
        className={cn(
          "place-items-center rounded-full bg-white/10 text-accent-soft",
          mode === "full" ? "hidden size-14 sm:grid" : "grid size-8"
        )}
      >
        <LiveIcon name="clapper" size={mode === "full" ? 26 : 16} />
      </span>
      <Title mode={mode}>라이브 종료</Title>
      <Body mode={mode}>
        {detail.endReason
          ? LIVE_END_MESSAGE[detail.endReason]
          : "라이브 스트리밍이 종료되었습니다."}
        <br />
        {replayReady
          ? "녹화된 VOD 다시보기와 단독 프로모션 혜택을 계속 이용하실 수 있습니다."
          : "다시보기 영상은 준비되는 대로 이곳에서 볼 수 있어요."}
      </Body>
      {mode === "full" ? (
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={onReplay}
            disabled={!replayReady}
            className={cn(solidButton, "disabled:cursor-not-allowed disabled:opacity-60")}
          >
            <LiveIcon name="play" size={14} />
            다시보기
          </button>
          <Link href="/" className={ghostButton}>
            홈으로 이동하기
          </Link>
        </div>
      ) : null}
    </StageFrame>
  );
}

export function CanceledScreen({ mode }: { mode: LivePlayerMode }) {
  return (
    <StageFrame mode={mode}>
      <span
        className={cn(
          "grid place-items-center rounded-full bg-white/10 text-accent-soft",
          mode === "full" ? "size-14" : "size-8"
        )}
      >
        <LiveIcon name="close" size={mode === "full" ? 24 : 14} />
      </span>
      <Title mode={mode}>취소된 라이브</Title>
      <Body mode={mode}>
        판매자 사정으로 이 라이브는 취소되었습니다. 다른 라이브를 만나 보세요.
      </Body>
      {mode === "full" ? (
        <div className="mt-2">
          <Link href="/" className={solidButton}>
            <LiveIcon name="home" size={16} />
            홈으로 이동하기
          </Link>
        </div>
      ) : null}
    </StageFrame>
  );
}
