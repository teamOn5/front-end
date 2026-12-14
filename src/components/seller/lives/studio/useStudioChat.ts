"use client";

import { useCallback, useEffect, useState } from "react";

import {
  sellerChatMessagesAction,
  sellerSendChatAction,
} from "@/app/(seller)/studio/[shopUuid]/lives/actions";
import { LIVE_CHAT_REFRESH_MS } from "@/lib/live/liveRules";
import { randomId } from "@/lib/randomId";
import type { LiveChatMessage } from "@/service/live/chat/liveChatPort";

import type { StudioPhase } from "./LiveStage";

export type StudioChat = {
  messages: LiveChatMessage[];
  loaded: boolean;
  /** 판매자 메시지 보내기. 실패하면 이유를 돌려준다 */
  send: (content: string) => Promise<string | null>;
};

/**
 * 판매자 대시보드 채팅 (화면 위 채팅 · 채팅 탭이 같이 쓴다).
 * (임시) 실시간 소켓(LIVE-31)이 생기기 전까지 방송 중에는 몇 초마다 다시 읽는다.
 */
export function useStudioChat(shopUuid: string, liveId: string, phase: StudioPhase): StudioChat {
  const [messages, setMessages] = useState<LiveChatMessage[]>([]);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    const result = await sellerChatMessagesAction(shopUuid, liveId);
    if (result.ok) setMessages(result.data);
    setLoaded(true);
  }, [shopUuid, liveId]);

  useEffect(() => {
    // 방송 전에는 채팅이 없다
    if (phase === "prepare") return;
    const first = setTimeout(() => void load(), 0);
    const timer =
      phase === "onAir" ? setInterval(() => void load(), LIVE_CHAT_REFRESH_MS) : undefined;
    return () => {
      clearTimeout(first);
      if (timer) clearInterval(timer);
    };
  }, [load, phase]);

  const send = useCallback(
    async (content: string) => {
      const text = content.trim();
      if (!text) return "메시지를 입력해 주세요.";
      const result = await sellerSendChatAction(shopUuid, liveId, randomId(), text);
      if (!result.ok) return result.message;
      setMessages((list) =>
        list.some((item) => item.messageUuid === result.data.messageUuid)
          ? list
          : [...list, result.data]
      );
      return null;
    },
    [shopUuid, liveId]
  );

  return { messages, loaded, send };
}
