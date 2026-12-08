"use client";

import { useCallback, useEffect, useState } from "react";

import { chatMessagesAction } from "@/actions/live/liveActions";
import { LIVE_CHAT_REFRESH_MS } from "@/lib/live/liveRules";
import type { LiveChatMessage } from "@/service/live/chat/liveChatPort";

export type LiveChatFeed = {
  messages: LiveChatMessage[];
  loaded: boolean;
  /** 내가 보낸 메시지를 바로 목록에 붙인다 (다음 읽기에서 같은 ID 면 겹치지 않는다) */
  append: (message: LiveChatMessage) => void;
};

/**
 * 채팅 내역 (LIVE-23). 채팅 탭이 닫혀 있어도 읽어 둬야 "새 채팅" 점을 띄울 수 있어 오른쪽 패널이 들고 있다.
 * (임시) 실시간 소켓(LIVE-31)이 생기기 전까지 방송 중에는 몇 초마다 다시 읽는다.
 */
export function useLiveChatFeed(liveId: string, onAir: boolean): LiveChatFeed {
  const [messages, setMessages] = useState<LiveChatMessage[]>([]);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    const result = await chatMessagesAction(liveId);
    if (result.ok) setMessages(result.data);
    setLoaded(true);
  }, [liveId]);

  useEffect(() => {
    // 처음 한 번은 바로, 방송 중이면 그 뒤로 몇 초마다
    const first = setTimeout(() => void load(), 0);
    const timer = onAir ? setInterval(() => void load(), LIVE_CHAT_REFRESH_MS) : undefined;
    return () => {
      clearTimeout(first);
      if (timer) clearInterval(timer);
    };
  }, [load, onAir]);

  const append = useCallback(
    (message: LiveChatMessage) =>
      setMessages((list) =>
        list.some((item) => item.messageUuid === message.messageUuid) ? list : [...list, message]
      ),
    []
  );

  return { messages, loaded, append };
}
