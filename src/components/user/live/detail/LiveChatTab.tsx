"use client";

import { useEffect, useRef, useState, useTransition } from "react";

import { sendChatAction } from "@/actions/live/liveActions";
import { cn } from "@/lib/cn";
import { clock, isOnAir, LIVE_CHAT_MAX_LENGTH } from "@/lib/live/liveRules";
import { randomId } from "@/lib/randomId";
import type { ChatSenderRole, LiveChatMessage } from "@/service/live/chat/liveChatPort";
import type { LiveDetailBody } from "@/service/live/detail/liveDetailPort";

import { LiveIcon } from "../LiveIcon";
import type { LiveChatFeed } from "./useLiveChatFeed";

const ROLE_LABEL: Partial<Record<ChatSenderRole, string>> = {
  HOST: "진행자",
  SELLER: "판매자",
  ADMIN: "운영자",
};

/** 채팅 위에 고정되는 보낸 사람 (진행자·판매자) */
const PINNED_ROLES = new Set<ChatSenderRole>(["HOST", "SELLER"]);

const AVATAR_COLORS = [
  "bg-accent-soft text-secondary",
  "bg-tertiary text-primary",
  "bg-surface text-neutral-700",
];

/**
 * 채팅 탭. LIVE-23 내역, LIVE-24 보내기.
 * 내역은 오른쪽 패널이 읽어서 넘겨준다 (useLiveChatFeed).
 * 방송이 끝나면 "채팅 기록"으로 읽기만 한다.
 */
export function LiveChatTab({ detail, feed }: { detail: LiveDetailBody; feed: LiveChatFeed }) {
  const { messages, loaded, append } = feed;
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const listRef = useRef<HTMLOListElement | null>(null);
  const stickRef = useRef(true);
  const onAir = isOnAir(detail.status);
  const canSend = detail.status === "RUNNING";
  const liveId = detail.liveId;

  // 맨 아래를 보고 있을 때만 새 메시지를 따라 내려간다
  useEffect(() => {
    const list = listRef.current;
    if (list && stickRef.current) list.scrollTop = list.scrollHeight;
  }, [messages]);

  // 진행자·판매자 메시지는 일반 채팅과 섞이지 않게 위에 자동 고정한다 (최신이 맨 위)
  const pinned = messages.filter((message) => PINNED_ROLES.has(message.sender.role)).reverse();
  const chats = messages.filter((message) => !PINNED_ROLES.has(message.sender.role));

  const send = () => {
    const content = text.trim();
    if (!content || pending) return;
    setError(null);
    startTransition(async () => {
      const result = await sendChatAction(liveId, randomId(), content);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setText("");
      stickRef.current = true;
      append(result.data);
    });
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      {pinned.length > 0 ? <PinnedMessages messages={pinned} /> : null}
      <ol
        ref={listRef}
        onScroll={(event) => {
          const list = event.currentTarget;
          stickRef.current = list.scrollHeight - list.scrollTop - list.clientHeight < 48;
        }}
        aria-live="polite"
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-4 pb-3 sm:px-5"
      >
        <li className="flex gap-2.5 rounded-xl bg-surface px-3.5 py-3 text-xs leading-5 text-neutral-700">
          <LiveIcon name="shield" size={18} className="mt-0.5 shrink-0 text-secondary" />
          <span>
            {detail.shop?.name ?? "LIVE PICK"} 공식 라이브에 오신 것을 환영합니다. 방송 중 궁금한
            소재 및 사이즈는 자유롭게 문의해주세요.
          </span>
        </li>
        {!loaded ? (
          <li className="py-6 text-center text-xs text-neutral-400">채팅을 불러오는 중...</li>
        ) : null}
        {loaded && chats.length === 0 ? (
          <li className="py-6 text-center text-xs text-neutral-400">
            아직 채팅이 없어요. 첫 메시지를 남겨 보세요!
          </li>
        ) : null}
        {chats.map((message, index) => {
          const role = ROLE_LABEL[message.sender.role];
          const staff = Boolean(role);
          return (
            <li
              key={message.messageUuid}
              className={cn("flex gap-2.5", staff && "border-l-2 border-primary pl-2")}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold",
                  staff ? "bg-primary text-white" : AVATAR_COLORS[index % AVATAR_COLORS.length]
                )}
              >
                {message.sender.nickname.slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className={cn("font-semibold", staff ? "text-secondary" : "text-neutral")}>
                    {staff
                      ? `${role === "진행자" ? "호스트" : role}_${message.sender.nickname}`
                      : message.sender.nickname}
                  </span>
                  {role ? (
                    <span className="rounded bg-primary px-1.5 py-px text-[10px] font-semibold text-white">
                      {role}
                    </span>
                  ) : null}
                  <time
                    className="font-mono text-[11px] text-neutral-400"
                    dateTime={message.createdAt}
                  >
                    {clock(message.createdAt)}
                  </time>
                </p>
                <p
                  className={cn(
                    "mt-1 inline-block max-w-full rounded-xl rounded-tl-sm px-3 py-2 text-[13px] leading-5 break-words whitespace-pre-wrap",
                    staff ? "bg-tertiary/70 text-neutral" : "bg-surface text-neutral-700"
                  )}
                >
                  {message.content}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
        className="shrink-0 border-t border-line-soft px-4 pt-3 pb-4 sm:px-5"
      >
        <div className="flex items-center gap-2 rounded-xl border border-line-soft bg-white py-1 pr-1 pl-3 focus-within:border-secondary">
          <label htmlFor="live-chat-input" className="sr-only">
            채팅 입력
          </label>
          <input
            id="live-chat-input"
            value={text}
            onChange={(event) => setText(event.target.value.slice(0, LIVE_CHAT_MAX_LENGTH))}
            disabled={!canSend}
            maxLength={LIVE_CHAT_MAX_LENGTH}
            placeholder={
              canSend
                ? "실시간 댓글로 소통해보세요."
                : onAir
                  ? "방송이 다시 연결되면 채팅할 수 있어요."
                  : detail.status === "TERMINATED"
                    ? "라이브가 종료되어 채팅을 보낼 수 없어요."
                    : "방송이 시작되면 채팅할 수 있어요."
            }
            className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-400 disabled:cursor-not-allowed"
          />
          <span className="shrink-0 font-mono text-[11px] text-neutral-400">
            {text.length}/{LIVE_CHAT_MAX_LENGTH}자
          </span>
          <button
            type="submit"
            disabled={!canSend || pending || !text.trim()}
            className="h-10 shrink-0 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            전송
          </button>
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-[11px] text-neutral-400">
          <LiveIcon name="smile" size={15} />
          <LiveIcon name="heart" size={15} />
          <span>라이브 규정에 위배되는 댓글은 제재될 수 있습니다.</span>
        </p>
        {error ? (
          <p role="alert" className="mt-1 text-xs text-danger">
            {error}
          </p>
        ) : null}
      </form>
    </div>
  );
}

/**
 * 채팅 위 고정 영역: 진행자·판매자 메시지.
 * 평소에는 가장 최근 것 하나만 두 줄로 보이고, 펼치면 이전 고정 메시지까지 모두 본다.
 */
function PinnedMessages({ messages }: { messages: LiveChatMessage[] }) {
  const [open, setOpen] = useState(false);
  const shown = open ? messages : messages.slice(0, 1);
  return (
    <div className="shrink-0 border-b border-line-soft bg-tertiary/60 px-4 py-2.5 sm:px-5">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-secondary">
          <LiveIcon name="megaphone" size={13} />
          고정 댓글
          <span className="font-mono text-neutral-400">{messages.length}</span>
        </p>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="rounded-md px-1.5 py-0.5 text-[11px] text-neutral-500 hover:bg-white/70 hover:text-neutral"
        >
          {open ? "접기" : messages.length > 1 ? `펼치기 (+${messages.length - 1})` : "펼치기"}
        </button>
      </div>
      <ul
        className={cn(
          "mt-1.5 flex flex-col gap-2",
          open && "max-h-[min(240px,30dvh)] overflow-y-auto pr-1"
        )}
      >
        {shown.map((message) => {
          const role = ROLE_LABEL[message.sender.role];
          return (
            <li key={message.messageUuid} className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-primary text-[11px] font-bold text-white"
              >
                {message.sender.nickname.slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="rounded bg-primary px-1.5 py-px text-[10px] font-semibold text-white">
                    {role}
                  </span>
                  <span className="font-semibold text-secondary">{message.sender.nickname}</span>
                  <time
                    className="font-mono text-[11px] text-neutral-400"
                    dateTime={message.createdAt}
                  >
                    {clock(message.createdAt)}
                  </time>
                </p>
                <p
                  className={cn(
                    "mt-0.5 text-[13px] leading-5 break-words whitespace-pre-wrap text-neutral",
                    !open && "line-clamp-2"
                  )}
                >
                  {message.content}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
