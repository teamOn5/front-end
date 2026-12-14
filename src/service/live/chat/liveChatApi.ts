import type { LiveViewer } from "@/service/live/detail/liveDetailPort";
import { gatewayClient } from "@/service/gatewayClient";

import type { ChatSenderRole, LiveChatMessage, LiveChatPort } from "./liveChatPort";

function auth({ accessToken }: LiveViewer) {
  return { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined };
}

/** GET .../chat-messages 응답 (LiveChatHistoryResponse). 새 메시지가 앞에 온다 */
type ChatHistoryResponse = {
  messages: {
    messageId: string;
    type: "TEXT";
    sender: {
      userId: string | null;
      nickname: string | null;
      profileImageUrl: string | null;
      role: ChatSenderRole;
    };
    content: string;
    createdAt: string;
  }[];
  hasMore: boolean;
};

/** 진짜 live-service 채팅 */
export const liveChatApi: LiveChatPort = {
  async getMessages(viewer, liveId) {
    const response = await gatewayClient.get<ChatHistoryResponse>(
      `/api/v1/lives/${encodeURIComponent(liveId)}/chat-messages`,
      { ...auth(viewer), params: { size: 100 }, timeout: 8000 }
    );
    if (!response.data) return { ...response, data: null };
    // 화면은 오래된 것부터 그린다
    const data: LiveChatMessage[] = response.data.messages.toReversed().map((message) => ({
      messageUuid: message.messageId,
      clientMessageId: null,
      liveUuid: liveId,
      type: message.type,
      sender: {
        userUuid: message.sender.userId,
        nickname: message.sender.nickname ?? "시청자",
        profileImageUrl: message.sender.profileImageUrl,
        role: message.sender.role,
      },
      content: message.content,
      createdAt: message.createdAt,
    }));
    return { ...response, data };
  },
  // 응답에는 ID 와 시각만 있다. 내 화면에 바로 보일 값은 여기서 채우고, 다음 조회 때 서버 값으로 바뀐다
  async send(viewer, liveId, message, sender) {
    const response = await gatewayClient.post<{ messageId: string; createdAt: string }>(
      `/api/v1/lives/${encodeURIComponent(liveId)}/chat-messages`,
      { content: message.content },
      { ...auth(viewer), timeout: 8000 }
    );
    if (!response.data) return { ...response, data: null };
    return {
      ...response,
      data: {
        messageUuid: response.data.messageId,
        clientMessageId: message.clientMessageId,
        liveUuid: liveId,
        type: "TEXT",
        sender: {
          userUuid: null,
          nickname: sender?.nickname ?? "나",
          profileImageUrl: null,
          role: sender?.role ?? "VIEWER",
        },
        content: message.content,
        createdAt: response.data.createdAt,
      },
    };
  },
};
