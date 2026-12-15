"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { chatSocketTicketAction } from "@/actions/live/chatSocketActions";
import type { LiveChatMessage } from "@/service/live/chat/liveChatPort";
import { openLiveChatSocket, type LiveChatSocket } from "@/service/live/chat/liveChatSocket";

const RECONNECT_MS = 3_000;
/** 내 메시지가 이 시간 안에 돌아오지 않으면 실패로 본다 (서버는 거절 이유를 알려 주지 않는다) */
const ECHO_TIMEOUT_MS = 5_000;
const KEEP_LIMIT = 300;

function merge(current: LiveChatMessage[], incoming: LiveChatMessage[]) {
  const byId = new Map(current.map((message) => [message.messageUuid, message]));
  for (const message of incoming) byId.set(message.messageUuid, message);
  return [...byId.values()]
    .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt))
    .slice(-KEEP_LIMIT);
}

type Waiting = { content: string; done: (failed: string | null) => void };

/**
 * 채팅 목록 + 실시간 소켓. 내역(LIVE-23)은 쓰는 쪽이 읽어 add 로 넣는다.
 * 소켓이 없는 가짜 데이터 모드에서는 sendOverSocket 이 null 을 돌려주므로 서버 액션으로 보낸다.
 */
export function useLiveChatStream(liveId: string, live: boolean) {
  const [list, setList] = useState<LiveChatMessage[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const socketRef = useRef<LiveChatSocket | null>(null);
  const modeRef = useRef<"loading" | "socket" | "none">("loading");
  const userRef = useRef<string | null>(null);
  const waitingRef = useRef(new Set<Waiting>());

  const add = useCallback(
    (incoming: LiveChatMessage[]) => setList((current) => merge(current, incoming)),
    []
  );

  useEffect(() => {
    if (!live) return;
    let stopped = false;
    let retry: ReturnType<typeof setTimeout> | undefined;

    const connect = async () => {
      // 다시 붙을 때마다 새 토큰을 받는다 (게이트웨이가 토큰 만료 시각에 연결을 끊는다)
      const ticket = await chatSocketTicketAction().catch(() => undefined);
      if (stopped) return;
      if (ticket === null) {
        modeRef.current = "none";
        return;
      }
      modeRef.current = "socket";
      const again = () => {
        socketRef.current = null;
        if (!stopped) retry = setTimeout(() => void connect(), RECONNECT_MS);
      };
      if (!ticket) return again();
      userRef.current = ticket.userId;
      setUserId(ticket.userId);
      try {
        socketRef.current = openLiveChatSocket({
          url: ticket.url,
          token: ticket.token,
          liveId,
          onClose: again,
          onMessage: (message) => {
            add([message]);
            if (message.sender.userUuid !== userRef.current) return;
            for (const waiting of waitingRef.current) {
              if (waiting.content === message.content) {
                waiting.done(null);
                break;
              }
            }
          },
        });
      } catch {
        // https 화면에서 ws 주소를 열면 여기로 온다. 다시 해도 같아서 그만둔다
        socketRef.current = null;
      }
    };
    void connect();

    return () => {
      stopped = true;
      clearTimeout(retry);
      socketRef.current?.close();
      socketRef.current = null;
    };
  }, [liveId, live, add]);

  const sendOverSocket = useCallback((content: string, pinned: boolean) => {
    if (modeRef.current === "none") return null;
    return new Promise<string | null>((resolve) => {
      const waiting: Waiting = {
        content,
        done: (failed) => {
          clearTimeout(timer);
          waitingRef.current.delete(waiting);
          resolve(failed);
        },
      };
      if (!socketRef.current?.send(content, pinned)) {
        resolve("채팅에 연결하는 중이에요. 잠시 뒤 다시 보내 주세요.");
        return;
      }
      waitingRef.current.add(waiting);
      const timer = setTimeout(
        () => waiting.done("메시지를 보내지 못했어요. 채팅이 꺼져 있는지 확인해 주세요."),
        ECHO_TIMEOUT_MS
      );
    });
  }, []);

  // 닉네임이 없는 내 메시지는 "나"로 보여 준다
  const messages = useMemo(
    () =>
      list.map((message) =>
        userId && message.sender.userUuid === userId && message.sender.role === "VIEWER"
          ? { ...message, sender: { ...message.sender, nickname: "나" } }
          : message
      ),
    [list, userId]
  );

  return { messages, add, sendOverSocket };
}
