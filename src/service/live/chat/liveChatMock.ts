import { mockOk } from "@/service/mockOk";

import { seedChatMessages } from "./liveChatData";
import type { LiveChatMessage, LiveChatPort } from "./liveChatPort";

/** 서버가 켜져 있는 동안만 기억하는 가짜 채팅방 (라이브별) */
const rooms = new Map<string, LiveChatMessage[]>();

function room(liveId: string) {
  let messages = rooms.get(liveId);
  if (!messages) {
    messages = seedChatMessages(liveId, Date.now());
    rooms.set(liveId, messages);
  }
  return messages;
}

export const liveChatMock: LiveChatPort = {
  async getMessages(_viewer, liveId) {
    return mockOk(room(liveId).slice(-100));
  },
  async send(_viewer, liveId, { clientMessageId, content }, sender) {
    const message: LiveChatMessage = {
      messageUuid: crypto.randomUUID(),
      clientMessageId,
      liveUuid: liveId,
      type: "TEXT",
      sender: {
        userUuid: null,
        nickname: sender?.nickname ?? "나",
        profileImageUrl: null,
        role: sender?.role ?? "VIEWER",
      },
      content,
      createdAt: new Date().toISOString(),
    };
    room(liveId).push(message);
    return mockOk(message);
  },
};
