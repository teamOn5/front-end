import { API_FALLBACK, canFallBack } from "@/lib/apiFallback";

import { liveChatApi } from "./liveChatApi";
import { liveChatMock } from "./liveChatMock";
import type { LiveChatMessage, LiveChatPort } from "./liveChatPort";

/** 서버가 받아 주지 않은 내 메시지 (라이브별, 개발 서버가 켜져 있는 동안) */
const shared = globalThis as typeof globalThis & {
  __livepickStandInChatV1?: Map<string, LiveChatMessage[]>;
};
const kept = (shared.__livepickStandInChatV1 ??= new Map());

const withStandIn: LiveChatPort = {
  async getMessages(viewer, liveId) {
    const real = await liveChatApi.getMessages(viewer, liveId);
    const mine = kept.get(liveId) ?? [];
    if (!real.data) return canFallBack(real) ? liveChatMock.getMessages(viewer, liveId) : real;
    return mine.length === 0
      ? real
      : {
          ...real,
          data: [...real.data, ...mine].sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
        };
  },
  async send(viewer, liveId, message, sender) {
    const real = await liveChatApi.send(viewer, liveId, message, sender);
    if (!canFallBack(real)) return real;
    const made = await liveChatMock.send(viewer, liveId, message, sender);
    if (made.data) kept.set(liveId, [...(kept.get(liveId) ?? []), made.data].slice(-100));
    return made;
  },
};

export const liveChatWithFallback: LiveChatPort = API_FALLBACK ? withStandIn : liveChatApi;
