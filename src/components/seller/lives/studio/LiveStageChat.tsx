"use client";

import { useEffect, useRef, useState } from "react";

import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import { LIVE_CHAT_MAX_LENGTH } from "@/lib/live/liveRules";
import { liveClock } from "@/lib/seller/sellerLiveRules";

import { ROLE_LABEL } from "./LiveStudioChat";
import type { StudioChat } from "./useStudioChat";

/** 화면 위에는 최근 채팅만 (전체 내역은 채팅 탭) */
const OVERLAY_LIMIT = 60;

/**
 * 방송 중 라이브 화면 위에 겹쳐 보이는 실시간 채팅.
 * 판매자가 영상과 채팅을 한눈에 보면서 바로 답할 수 있게 한다.
 * 위로 올려 읽는 중에는 자동으로 내려가지 않고 [새 채팅] 버튼을 띄운다.
 */
export function LiveStageChat({ chat, chatEnabled }: { chat: StudioChat; chatEnabled: boolean }) {
  const { messages, loaded } = chat;
  const recent = messages.slice(-OVERLAY_LIMIT);
  const listRef = useRef<HTMLOListElement>(null);
  const [atBottom, setAtBottom] = useState(true);
  const [seen, setSeen] = useState(messages.length);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toBottom = () => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  };

  // 맨 아래를 보고 있을 때만 새 채팅을 따라 내려간다
  useEffect(() => {
    if (atBottom) toBottom();
  }, [messages.length, atBottom]);

  const unread = atBottom ? 0 : Math.max(messages.length - seen, 0);

  const send = async () => {
    if (!text.trim()) return;
    setSending(true);
    const failed = await chat.send(text);
    setSending(false);
    setError(failed);
    if (!failed) {
      setText("");
      setAtBottom(true);
    }
  };

  return (
    <section
      aria-label="실시간 채팅"
      className="pointer-events-auto flex h-full min-h-0 flex-col overflow-hidden rounded-xl bg-black/60 text-white backdrop-blur-md"
    >
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-3.5 py-2.5">
        <span className="inline-flex items-center gap-1.5 text-sm font-bold">
          <DashboardIcon name="chat" size={15} className="text-accent" />
          실시간 채팅
          <span className="font-mono font-normal text-white/60 tabular-nums">
            {messages.length.toLocaleString("ko-KR")}
          </span>
        </span>
        {!chatEnabled ? (
          <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] text-white/80">
            시청자 채팅 꺼짐
          </span>
        ) : null}
      </header>

      <div className="relative min-h-0 flex-1">
        <ol
          ref={listRef}
          aria-label="최근 채팅"
          aria-live="polite"
          onScroll={(event) => {
            const list = event.currentTarget;
            const bottom = list.scrollHeight - list.scrollTop - list.clientHeight < 24;
            // 맨 아래에서 막 벗어날 때까지 본 채팅 수를 기억한다
            if (bottom || atBottom) setSeen(messages.length);
            setAtBottom(bottom);
          }}
          className="flex h-full flex-col gap-2.5 overflow-y-auto overscroll-contain px-3.5 py-2 [mask-image:linear-gradient(to_bottom,transparent,black_20px)] [scrollbar-width:thin]"
        >
          <li className="mt-auto" aria-hidden="true" />
          {!loaded ? (
            <li className="text-sm text-white/70">채팅을 불러오는 중…</li>
          ) : recent.length === 0 ? (
            <li className="text-sm text-white/70">아직 채팅이 없어요.</li>
          ) : (
            recent.map((message) => {
              const role = ROLE_LABEL[message.sender.role];
              return (
                <li
                  key={message.messageUuid}
                  className={cn(
                    "flex flex-col gap-0.5",
                    // 판매자·진행자 메시지는 한눈에 보이게 칸을 칠한다
                    role && "-mx-1.5 rounded-lg bg-accent/15 px-1.5 py-1"
                  )}
                >
                  <span className="flex items-center gap-1.5 text-[13px]">
                    {role ? (
                      <span className="rounded bg-accent px-1.5 py-0.5 text-[10px] leading-none font-bold text-primary">
                        {role}
                      </span>
                    ) : null}
                    <span className={cn("font-bold", role ? "text-accent" : "text-white/75")}>
                      {message.sender.nickname}
                    </span>
                    <span className="ml-auto font-mono text-[10px] text-white/45 tabular-nums">
                      {liveClock(message.createdAt)}
                    </span>
                  </span>
                  <span className="text-base leading-relaxed break-words text-white sm:text-[17px]">
                    {message.content}
                  </span>
                </li>
              );
            })
          )}
        </ol>
        {unread > 0 ? (
          <button
            type="button"
            onClick={() => {
              setAtBottom(true);
              setSeen(messages.length);
              toBottom();
            }}
            className="absolute bottom-2 left-1/2 inline-flex h-8 -translate-x-1/2 items-center gap-1 rounded-full bg-white px-3.5 text-xs font-semibold text-primary shadow"
          >
            <DashboardIcon name="chevronRight" size={12} className="rotate-90" />새 채팅 {unread}개
          </button>
        ) : null}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void send();
        }}
        className="flex shrink-0 items-center gap-1.5 border-t border-white/10 p-2"
      >
        <label htmlFor="stage-chat" className="sr-only">
          판매자 메시지
        </label>
        <input
          id="stage-chat"
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={LIVE_CHAT_MAX_LENGTH}
          placeholder="쇼핑몰 이름으로 메시지 보내기"
          autoComplete="off"
          className="h-10 min-w-0 flex-1 rounded-lg border border-white/20 bg-white/10 px-3 text-sm text-white placeholder:text-white/50 focus:border-accent focus:outline-none"
        />
        <button
          type="submit"
          disabled={sending || !text.trim()}
          aria-label="보내기"
          className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-primary hover:opacity-90 disabled:opacity-40"
        >
          <DashboardIcon name="arrowRight" size={15} />
        </button>
      </form>
      {error ? (
        <p className="shrink-0 px-3 pb-2 text-xs text-red-300" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}
