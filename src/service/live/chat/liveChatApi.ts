import type { LiveViewer } from "@/service/live/detail/liveDetailPort";
import { gatewayClient } from "@/service/gatewayClient";

import type { ChatSenderRole, LiveChatMessage, LiveChatPort } from "./liveChatPort";
import { fallbackNickname } from "./liveChatSocket";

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

/** 진짜 live-service 채팅 내역. 보내기는 REST 가 없어지고 소켓(liveChatSocket)으로만 한다 */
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
        nickname: message.sender.nickname ?? fallbackNickname(message.sender.role),
        profileImageUrl: message.sender.profileImageUrl,
        role: message.sender.role,
      },
      content: message.content,
      createdAt: message.createdAt,
    }));
    return { ...response, data };
  },
};
