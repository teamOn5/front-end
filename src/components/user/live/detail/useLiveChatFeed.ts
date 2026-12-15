"use client";

import { useCallback, useEffect, useState } from "react";

import { chatMessagesAction, sendChatAction } from "@/actions/live/liveActions";
import { useLiveChatStream } from "@/components/live/useLiveChatStream";
import { LIVE_CHAT_REFRESH_MS } from "@/lib/live/liveRules";
import { randomId } from "@/lib/randomId";
import type { LiveChatMessage } from "@/service/live/chat/liveChatPort";

export type LiveChatFeed = {
  messages: LiveChatMessage[];
  loaded: boolean;
  /** 시청자 메시지 보내기. 실패하면 이유를 돌려준다 */
  send: (content: string) => Promise<string | null>;
};

/**
 * 채팅 내역 (LIVE-23) + 실시간 소켓. 채팅 탭이 닫혀 있어도 읽어 둬야 "새 채팅" 점을 띄울 수 있어 오른쪽 패널이 들고 있다.
 * 방송 중 몇 초마다 다시 읽는 것은 소켓이 끊긴 사이의 메시지를 채우기 위해서다.
 */
export function useLiveChatFeed(liveId: string, onAir: boolean): LiveChatFeed {
  const { messages, add, sendOverSocket } = useLiveChatStream(liveId, onAir);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    const result = await chatMessagesAction(liveId);
    if (result.ok) add(result.data);
    setLoaded(true);
  }, [liveId, add]);

  useEffect(() => {
    // 처음 한 번은 바로, 방송 중이면 그 뒤로 몇 초마다
    const first = setTimeout(() => void load(), 0);
    const timer = onAir ? setInterval(() => void load(), LIVE_CHAT_REFRESH_MS) : undefined;
    return () => {
      clearTimeout(first);
      if (timer) clearInterval(timer);
    };
  }, [load, onAir]);

  const send = useCallback(
    async (content: string) => {
      const sent = sendOverSocket(content, false);
      if (sent) return sent;
      const result = await sendChatAction(liveId, randomId(), content);
      if (!result.ok) return result.message;
      add([result.data]);
      return null;
    },
    [liveId, add, sendOverSocket]
  );

  return { messages, loaded, send };
}
