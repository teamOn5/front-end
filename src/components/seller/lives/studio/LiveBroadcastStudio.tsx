"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";

import {
  chatSettingAction,
  deleteNoticeAction,
  endLiveAction,
  preflightAction,
  saveNoticeAction,
  sellerLiveDetailAction,
  startLiveAction,
} from "@/app/(seller)/studio/[shopUuid]/lives/actions";
import {
  StudioNoticeBar,
  StudioPageHeading,
  studioOutlineButtonClass,
  studioPrimaryButtonClass,
  type StudioNotice,
} from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { LIVE_REFRESH_MS } from "@/lib/live/liveRules";
import { cn } from "@/lib/cn";
import { liveClock, statusGroup } from "@/lib/seller/sellerLiveRules";
import { isCanceled, type LiveDetailBody } from "@/service/live/detail/liveDetailPort";
import type { SellerLivePreflight } from "@/service/live/seller/sellerLivePort";

import { LiveCheckPanel } from "./LiveCheckPanel";
import { LiveStage, type StudioPhase } from "./LiveStage";
import { LiveInfoCard, LiveStudioTabs } from "./LiveStudioTabs";
import { useStudioChat } from "./useStudioChat";

/** 송출 점검은 OBS 연결을 기다리는 동안 자주 본다 */
const PREFLIGHT_MS = 3_000;

type LiveBroadcastStudioProps = {
  shopUuid: string;
  initialDetail: LiveDetailBody;
  initialPreflight: SellerLivePreflight | null;
  initialChatEnabled: boolean;
  now: number;
};

function phaseOf(detail: LiveDetailBody): StudioPhase {
  const group = statusGroup(detail.status);
  if (group === "live") return "onAir";
  if (group === "waiting") return "prepare";
  return "ended";
}

const BLOCKED_TEXT = {
  INGEST_NOT_CONNECTED: "OBS 송출이 연결되면 방송을 시작할 수 있어요.",
  BEFORE_SCHEDULED_START: "예정 시각이 되면 방송을 시작할 수 있어요.",
  SHOP_SUSPENDED: "쇼핑몰이 운영 정지 상태라 방송할 수 없어요.",
} as const;

/** 라이브 준비하기 (STEP 02) · 방송 중 대시보드 · 종료 요약을 한 화면에서 */
export function LiveBroadcastStudio({
  shopUuid,
  initialDetail,
  initialPreflight,
  initialChatEnabled,
  now: initialNow,
}: LiveBroadcastStudioProps) {
  const router = useRouter();
  const [detail, setDetail] = useState(initialDetail);
  const [preflight, setPreflight] = useState(initialPreflight);
  const [checkedAt, setCheckedAt] = useState<number | null>(initialPreflight ? initialNow : null);
  const [chatEnabled, setChatEnabled] = useState(initialChatEnabled);
  const [notice, setNotice] = useState<StudioNotice>(null);
  const [now, setNow] = useState(initialNow);
  const [checking, startChecking] = useTransition();
  const [working, startWorking] = useTransition();
  const [chatSaving, startChatSaving] = useTransition();
  // 방송을 시작한 직후에는 상세(조회용 데이터)가 잠깐 "대기"로 올 수 있다. 송출 점검이 방송 중이면 방송 중이다
  const startedByPreflight = preflight?.status === "RUNNING" || preflight?.status === "PAUSED";
  const detailPhase = phaseOf(detail);
  const phase = detailPhase === "prepare" && startedByPreflight ? "onAir" : detailPhase;
  const liveId = detail.liveId;
  const base = `/studio/${encodeURIComponent(shopUuid)}/lives`;
  // 채팅은 한 번만 불러와 화면 위 채팅과 채팅 탭이 같이 쓴다
  const chat = useStudioChat(shopUuid, liveId, phase);

  const message = (tone: "success" | "error" | "info", text: string) => setNotice({ tone, text });

  const refreshDetail = useCallback(async () => {
    const result = await sellerLiveDetailAction(shopUuid, liveId);
    if (!result.ok) return;
    if (isCanceled(result.data)) {
      router.push(base);
      return;
    }
    setDetail(result.data);
  }, [shopUuid, liveId, router, base]);

  const recheck = useCallback(() => {
    startChecking(async () => {
      const result = await preflightAction(shopUuid, liveId);
      setCheckedAt(Date.now());
      if (!result.ok) {
        setNotice({ tone: "error", text: result.message });
        return;
      }
      setPreflight(result.data);
    });
  }, [shopUuid, liveId]);

  // 방송 전: 송출 점검을 몇 초마다 / 방송 중: 시청자 수·쿠폰 공개를 몇 초마다
  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 15_000);
    let poll: ReturnType<typeof setInterval> | undefined;
    if (phase === "prepare") poll = setInterval(recheck, PREFLIGHT_MS);
    if (phase === "onAir") poll = setInterval(() => void refreshDetail(), LIVE_REFRESH_MS);
    return () => {
      clearInterval(tick);
      if (poll) clearInterval(poll);
    };
  }, [phase, recheck, refreshDetail]);

  const start = () => {
    startWorking(async () => {
      const result = await startLiveAction(shopUuid, liveId);
      if (!result.ok) {
        message("error", result.message);
        recheck();
        return;
      }
      recheck();
      await refreshDetail();
      message("success", "방송을 시작했어요. 시청자 화면에 라이브가 열렸어요.");
    });
  };

  const end = () => {
    if (!window.confirm("방송을 종료할까요? 종료한 방송은 다시 시작할 수 없어요.")) return;
    startWorking(async () => {
      const result = await endLiveAction(shopUuid, liveId);
      if (!result.ok) {
        message("error", result.message);
        return;
      }
      await refreshDetail();
      message("success", "방송을 종료했어요. 수고하셨어요!");
    });
  };

  const toggleChat = (enabled: boolean) => {
    startChatSaving(async () => {
      const result = await chatSettingAction(shopUuid, liveId, enabled);
      if (!result.ok) {
        message("error", result.message);
        return;
      }
      setChatEnabled(enabled);
      message("success", enabled ? "시청자 채팅을 켰어요." : "시청자 채팅을 껐어요.");
    });
  };

  const saveNotice = async (content: string) => {
    const result = await saveNoticeAction(shopUuid, liveId, content);
    if (!result.ok) {
      message("error", result.message);
      return false;
    }
    await refreshDetail();
    message("success", "판매자 공지를 올렸어요.");
    return true;
  };

  const deleteNotice = async () => {
    const result = await deleteNoticeAction(shopUuid, liveId);
    if (!result.ok) {
      message("error", result.message);
      return false;
    }
    await refreshDetail();
    message("success", "판매자 공지를 내렸어요.");
    return true;
  };

  const canStart = phase === "prepare" && Boolean(preflight?.canStart);
  const statusText =
    phase === "onAir"
      ? `방송 중 · ${(detail.viewerCount ?? 0).toLocaleString("ko-KR")}명 시청`
      : phase === "ended"
        ? `방송 종료 · ${liveClock(detail.startedAt)} - ${liveClock(detail.endedAt)}`
        : canStart
          ? "송출 점검이 끝났어요. 방송을 시작할 수 있어요."
          : preflight?.blockedReason
            ? BLOCKED_TEXT[preflight.blockedReason]
            : "송출 상태를 확인하고 있어요.";

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <StudioPageHeading
        crumbs={[
          "라이브 방송 스튜디오",
          "라이브 관리",
          phase === "prepare" ? "방송 준비" : "라이브 대시보드",
        ]}
        title={
          phase === "prepare"
            ? "라이브 준비하기"
            : phase === "onAir"
              ? "라이브 대시보드"
              : "방송 결과"
        }
        description={
          phase === "prepare"
            ? "OBS 송출을 연결하고 화면·상품·쿠폰을 마지막으로 확인한 뒤 방송을 시작하세요."
            : phase === "onAir"
              ? "실시간 시청자 수와 채팅, 쿠폰 공개 상태를 보면서 방송을 진행하세요."
              : "끝난 방송의 정보와 연결 상품·쿠폰을 확인할 수 있어요."
        }
        actions={
          <>
            {phase === "prepare" ? (
              <>
                <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-tertiary px-3 font-mono text-[11px] font-bold text-secondary">
                  PRE-STREAM STAGE
                </span>
                <Link
                  href={`${base}/${encodeURIComponent(liveId)}/edit`}
                  className={cn(studioOutlineButtonClass, "h-9 text-xs")}
                >
                  <DashboardIcon name="edit" size={14} />
                  라이브 정보 수정
                </Link>
              </>
            ) : null}
            {phase === "onAir" ? (
              <button
                type="button"
                onClick={end}
                disabled={working}
                className={cn(
                  studioOutlineButtonClass,
                  "h-9 border-danger/40 text-xs text-danger hover:border-danger hover:text-danger"
                )}
              >
                <DashboardIcon name="stop" size={14} />
                라이브 종료하기
              </button>
            ) : null}
          </>
        }
      />

      <StudioNoticeBar notice={notice} />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-5">
          <LiveStage
            detail={detail}
            preflight={preflight}
            phase={phase}
            chatEnabled={chatEnabled}
            now={now}
            chat={chat}
          />
          <LiveStudioTabs
            shopUuid={shopUuid}
            chat={chat}
            detail={detail}
            phase={phase}
            chatEnabled={chatEnabled}
            onChatToggle={toggleChat}
            chatSaving={chatSaving}
            onSaveNotice={saveNotice}
            onDeleteNotice={deleteNotice}
          />
        </div>
        <aside className="flex min-w-0 flex-col gap-5 xl:sticky xl:top-[calc(var(--header-h)+1rem)]">
          {phase !== "ended" ? (
            <LiveCheckPanel
              preflight={preflight}
              phase={phase}
              chatEnabled={chatEnabled}
              checkedAt={checkedAt}
              checking={checking}
              onRecheck={recheck}
            />
          ) : null}
          <LiveInfoCard detail={detail} />
        </aside>
      </div>

      {/* 아래 고정 줄 */}
      <div className="sticky bottom-0 z-20 -mx-4 border-t border-line-soft bg-white/95 backdrop-blur sm:-mx-6 lg:-mx-8">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-wrap items-center gap-3 text-xs">
            <Link
              href={base}
              className="inline-flex items-center gap-1.5 font-medium text-neutral-700 hover:text-secondary"
            >
              <DashboardIcon name="arrowLeft" size={14} />
              {phase === "prepare" ? "취소 및 목록으로" : "목록으로"}
            </Link>
            <span
              role="status"
              className={cn(
                "flex min-w-0 items-center gap-1.5",
                phase === "prepare" && !canStart ? "text-amber-700" : "text-secondary"
              )}
            >
              <span
                className={cn(
                  "size-1.5 shrink-0 rounded-full",
                  phase === "prepare" && !canStart ? "animate-pulse bg-amber-500" : "bg-accent"
                )}
                aria-hidden="true"
              />
              <span className="truncate">{statusText}</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            {phase === "prepare" ? (
              <button
                type="button"
                onClick={start}
                disabled={!canStart || working}
                className={cn(studioPrimaryButtonClass, "h-10 text-xs")}
              >
                <DashboardIcon name="play" size={14} />
                {working ? "시작하는 중…" : "방송 시작하기"}
              </button>
            ) : null}
            {phase === "onAir" ? (
              <button
                type="button"
                onClick={end}
                disabled={working}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-danger px-5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                <DashboardIcon name="stop" size={14} />
                {working ? "종료하는 중…" : "방송 종료하기"}
              </button>
            ) : null}
            {phase === "ended" ? (
              <Link href={`${base}/new`} className={cn(studioPrimaryButtonClass, "h-10 text-xs")}>
                <DashboardIcon name="plus" size={14} />새 라이브 만들기
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
