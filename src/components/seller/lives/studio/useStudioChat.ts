"use client";

import { useCallback, useEffect, useState } from "react";

import {
  sellerChatMessagesAction,
  sellerSendChatAction,
} from "@/app/(seller)/studio/[shopUuid]/lives/actions";
import { useLiveChatStream } from "@/components/live/useLiveChatStream";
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
 * 실시간은 소켓으로 받고, 방송 중 몇 초마다 다시 읽는 것은 끊긴 사이를 채우기 위해서다.
 */
export function useStudioChat(shopUuid: string, liveId: string, phase: StudioPhase): StudioChat {
  const { messages, add, sendOverSocket } = useLiveChatStream(liveId, phase === "onAir");
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    const result = await sellerChatMessagesAction(shopUuid, liveId);
    if (result.ok) add(result.data);
    setLoaded(true);
  }, [shopUuid, liveId, add]);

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
      // 판매자 메시지는 고정으로 보낸다 (서버는 판매자 토큰일 때만 받아 준다)
      const sent = sendOverSocket(text, true);
      if (sent) return sent;
      const result = await sellerSendChatAction(shopUuid, liveId, randomId(), text);
      if (!result.ok) return result.message;
      add([result.data]);
      return null;
    },
    [shopUuid, liveId, add, sendOverSocket]
  );

  return { messages, loaded, send };
}
