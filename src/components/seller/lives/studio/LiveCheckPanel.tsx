"use client";

import { useState } from "react";

import { studioCardClass } from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import { liveClock } from "@/lib/seller/sellerLiveRules";
import type { SellerLivePreflight } from "@/service/live/seller/sellerLivePort";

import type { StudioPhase } from "./LiveStage";

type CheckState = "ok" | "wait" | "fail";

type LiveCheckPanelProps = {
  preflight: SellerLivePreflight | null;
  phase: StudioPhase;
  chatEnabled: boolean;
  checkedAt: number | null;
  checking: boolean;
  onRecheck: () => void;
};

/** 송출·채팅 연결 점검 (LIVE-10) + OBS 에 넣을 송출 서버 주소 · 스트림 키 */
export function LiveCheckPanel({
  preflight,
  phase,
  chatEnabled,
  checkedAt,
  checking,
  onRecheck,
}: LiveCheckPanelProps) {
  const reason = preflight?.blockedReason ?? null;
  const rows: { label: string; detail: string; state: CheckState }[] = [
    {
      label: "송출 서버 연결",
      detail: preflight?.ingestConnected
        ? "OBS 영상이 송출 서버에 들어오고 있어요."
        : "OBS 에서 [방송 시작] 을 눌러 송출해 주세요.",
      state: preflight?.ingestConnected ? "ok" : "wait",
    },
    {
      label: "방송 일정",
      detail:
        reason === "BEFORE_SCHEDULED_START"
          ? `예정 시각(${liveClock(preflight?.scheduledStartAt ?? null)})부터 시작할 수 있어요.`
          : "지금 방송을 시작할 수 있는 시간이에요.",
      state: reason === "BEFORE_SCHEDULED_START" ? "wait" : "ok",
    },
    {
      label: "쇼핑몰 상태",
      detail:
        reason === "SHOP_SUSPENDED"
          ? "쇼핑몰이 운영 정지 상태라 방송할 수 없어요."
          : "정상 운영 중이에요.",
      state: reason === "SHOP_SUSPENDED" ? "fail" : "ok",
    },
    {
      label: "채팅",
      detail: chatEnabled ? "시청자 채팅이 켜져 있어요." : "시청자 채팅이 꺼져 있어요.",
      state: "ok",
    },
  ];
  const stable =
    phase === "onAir" ? Boolean(preflight?.ingestConnected ?? true) : Boolean(preflight?.canStart);

  return (
    <section aria-labelledby="live-check" className={cn(studioCardClass, "flex flex-col p-5")}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-secondary">
            PRE-STREAM CHECK
          </p>
          <h2 id="live-check" className="mt-1 text-sm font-bold text-neutral">
            송출 · 채팅 연결 점검
          </h2>
        </div>
        <span
          role="status"
          className={cn(
            "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full px-2.5 font-mono text-[10px] font-bold",
            stable ? "bg-tertiary text-secondary" : "bg-amber-50 text-amber-700"
          )}
        >
          <span
            className={cn(
              "size-1.5 rounded-full",
              stable ? "bg-accent" : "animate-pulse bg-amber-500"
            )}
            aria-hidden="true"
          />
          {stable ? "ALL STABLE" : "CHECKING"}
        </span>
      </div>

      <ul className="mt-4 flex flex-col divide-y divide-line-soft">
        {rows.map((row) => (
          <li key={row.label} className="flex items-start gap-3 py-2.5 first:pt-0">
            <span
              className={cn(
                "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
                row.state === "ok" && "bg-tertiary text-secondary",
                row.state === "wait" && "bg-amber-50 text-amber-600",
                row.state === "fail" && "bg-danger/10 text-danger"
              )}
              aria-hidden="true"
            >
              <DashboardIcon
                name={row.state === "ok" ? "check" : row.state === "wait" ? "clock" : "x"}
                size={12}
              />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold text-neutral">{row.label}</span>
              <span className="mt-0.5 block text-[11px] leading-relaxed text-neutral-500">
                {row.detail}
              </span>
            </span>
          </li>
        ))}
      </ul>

      {preflight ? (
        <div className="mt-3 flex flex-col gap-2 border-t border-line-soft pt-4">
          <p className="text-xs font-semibold text-neutral">OBS 송출 설정</p>
          <SecretRow label="송출 서버 (RTMP)" value={preflight.ingestUrl} />
          <SecretRow label="스트림 키" value={preflight.streamKey} secret />
        </div>
      ) : null}

      <div className="mt-4 flex items-center justify-between gap-2 text-[11px] text-neutral-400">
        <span>
          {checkedAt
            ? `마지막 점검 ${new Date(checkedAt).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`
            : "점검 전"}
        </span>
        <button
          type="button"
          onClick={onRecheck}
          disabled={checking}
          className="inline-flex items-center gap-1 font-semibold text-secondary hover:underline disabled:opacity-50"
        >
          <DashboardIcon name="refresh" size={12} className={cn(checking && "animate-spin")} />
          다시 점검
        </button>
      </div>
    </section>
  );
}

/**
 * 클립보드에 복사한다. navigator.clipboard 는 http 주소(localhost 제외)에서는 없고,
 * 브라우저 권한에 막히기도 해서 그때는 숨긴 입력칸을 선택해 복사한다.
 */
async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = value;
    area.readOnly = true;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand("copy");
    area.remove();
    return copied;
  }
}

/** 복사 버튼이 있는 한 줄 (스트림 키는 가려 두고 눌러야 보인다) */
export function SecretRow({
  label,
  value,
  secret,
}: {
  label: string;
  value: string;
  secret?: boolean;
}) {
  const [shown, setShown] = useState(!secret);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (!(await copyText(value))) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="rounded-lg bg-page px-3 py-2">
      <p className="text-[10px] text-neutral-500">{label}</p>
      <div className="mt-0.5 flex items-center gap-1.5">
        <code className="min-w-0 flex-1 truncate font-mono text-[11px] text-neutral">
          {shown ? value : "•".repeat(Math.min(value.length, 24))}
        </code>
        {secret ? (
          <button
            type="button"
            onClick={() => setShown((value) => !value)}
            aria-label={shown ? `${label} 가리기` : `${label} 보기`}
            className="grid size-7 shrink-0 place-items-center rounded-md text-neutral-500 hover:bg-white hover:text-neutral"
          >
            <DashboardIcon name={shown ? "lock" : "eye"} size={13} />
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => void copy()}
          aria-label={`${label} 복사`}
          className={cn(
            "grid size-7 shrink-0 place-items-center rounded-md hover:bg-white",
            copied ? "text-secondary" : "text-neutral-500 hover:text-neutral"
          )}
        >
          <DashboardIcon name={copied ? "check" : "copy"} size={13} />
        </button>
      </div>
    </div>
  );
}
