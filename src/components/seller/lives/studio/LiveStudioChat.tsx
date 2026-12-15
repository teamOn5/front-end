"use client";

import { useEffect, useRef, useState } from "react";

import { studioInputClass } from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import { LIVE_CHAT_MAX_LENGTH } from "@/lib/live/liveRules";
import { liveClock } from "@/lib/seller/sellerLiveRules";
import type { ChatSenderRole } from "@/service/live/chat/liveChatPort";
import type { LiveDetailBody } from "@/service/live/detail/liveDetailPort";

import type { StudioPhase } from "./LiveStage";
import type { StudioChat } from "./useStudioChat";

export const ROLE_LABEL: Partial<Record<ChatSenderRole, string>> = {
  // 판매자 = 쇼핑몰. 진행자·판매자를 따로 나누지 않는다
  HOST: "판매자",
  SELLER: "판매자",
  ADMIN: "운영자",
};

type LiveStudioChatProps = {
  /** 화면 위 채팅과 같은 채팅 (useStudioChat) */
  chat: StudioChat;
  detail: LiveDetailBody;
  phase: StudioPhase;
  chatEnabled: boolean;
  onToggle: (enabled: boolean) => void;
  saving: boolean;
};

/**
 * 채팅 및 접속자 정보. 채팅은 대시보드가 한 번만 불러와 화면 위 채팅과 같이 쓴다.
 * 판매자·진행자 메시지는 시청자 화면 채팅 위쪽에 고정된다.
 */
export function LiveStudioChat({
  chat,
  detail,
  phase,
  chatEnabled,
  onToggle,
  saving,
}: LiveStudioChatProps) {
  const { messages, loaded } = chat;
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages.length]);

  const send = async () => {
    if (!text.trim()) return;
    setSending(true);
    const failed = await chat.send(text);
    setSending(false);
    setError(failed);
    if (!failed) setText("");
  };

  const viewers = new Set(
    messages
      .filter((item) => item.sender.role === "VIEWER")
      .map((item) => item.sender.userUuid ?? item.sender.nickname)
  ).size;

  return (
    <div className="grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
      <div className="flex flex-col gap-2">
        {[
          {
            label: "실시간 시청자",
            value:
              phase === "onAir" ? `${(detail.viewerCount ?? 0).toLocaleString("ko-KR")}명` : "-",
          },
          { label: "채팅 참여자", value: `${viewers.toLocaleString("ko-KR")}명` },
          { label: "채팅 메시지", value: `${messages.length.toLocaleString("ko-KR")}개` },
        ].map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between rounded-xl bg-page px-3.5 py-2.5"
          >
            <span className="text-[11px] text-neutral-500">{item.label}</span>
            <span className="text-sm font-bold text-neutral tabular-nums">{item.value}</span>
          </div>
        ))}
        <label className="mt-1 flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-line-soft px-3.5 py-2.5">
          <span>
            <span className="block text-xs font-semibold text-neutral">시청자 채팅</span>
            <span className="block text-[11px] text-neutral-500">
              {chatEnabled ? "켜져 있어요" : "꺼져 있어요"}
            </span>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={chatEnabled}
            disabled={saving || phase === "ended"}
            onChange={(event) => onToggle(event.target.checked)}
            className="peer sr-only"
          />
          <span
            className="relative h-6 w-10 shrink-0 rounded-full bg-line transition-colors peer-checked:bg-secondary peer-focus-visible:ring-2 peer-focus-visible:ring-secondary/40 peer-disabled:opacity-50 after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-4"
            aria-hidden="true"
          />
        </label>
      </div>

      <div className="flex min-w-0 flex-col rounded-xl border border-line-soft">
        <ol
          ref={listRef}
          aria-label="채팅 내역"
          aria-live="polite"
          className="flex h-80 flex-col gap-2.5 overflow-y-auto p-3.5"
        >
          {!loaded ? (
            <li className="m-auto text-xs text-neutral-400">채팅을 불러오는 중…</li>
          ) : messages.length === 0 ? (
            <li className="m-auto text-xs text-neutral-400">아직 채팅이 없어요.</li>
          ) : (
            messages.map((message) => {
              const role = ROLE_LABEL[message.sender.role];
              return (
                <li key={message.messageUuid} className="flex gap-2 text-base leading-relaxed">
                  <span className="shrink-0 pt-0.5 font-mono text-[11px] text-neutral-400 tabular-nums">
                    {liveClock(message.createdAt)}
                  </span>
                  <span className="min-w-0">
                    {role ? (
                      <span className="mr-1 rounded bg-primary px-1.5 py-0.5 align-[1px] text-[10px] font-bold text-white">
                        {role}
                      </span>
                    ) : null}
                    <span
                      className={cn("font-semibold", role ? "text-primary" : "text-neutral-700")}
                    >
                      {message.sender.nickname}
                    </span>{" "}
                    <span className="break-words text-neutral">{message.content}</span>
                  </span>
                </li>
              );
            })
          )}
        </ol>
        {phase === "ended" ? (
          <p className="border-t border-line-soft px-3 py-2.5 text-[11px] text-neutral-500">
            끝난 방송이에요. 채팅 내역만 볼 수 있어요.
          </p>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void send();
            }}
            className="flex items-center gap-2 border-t border-line-soft p-2"
          >
            <label htmlFor="studio-chat" className="sr-only">
              판매자 메시지
            </label>
            <input
              id="studio-chat"
              value={text}
              onChange={(event) => setText(event.target.value)}
              maxLength={LIVE_CHAT_MAX_LENGTH}
              placeholder="쇼핑몰 이름으로 메시지 보내기 (시청자 화면 위쪽에 고정돼요)"
              className={cn(studioInputClass, "h-10 text-sm")}
            />
            <button
              type="submit"
              disabled={sending || !text.trim()}
              aria-label="보내기"
              className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-white hover:bg-primary-800 disabled:opacity-50"
            >
              <DashboardIcon name="arrowRight" size={16} />
            </button>
          </form>
        )}
        {error ? (
          <p className="px-3 pb-2 text-[11px] text-danger" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
