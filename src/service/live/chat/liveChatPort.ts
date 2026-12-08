import type { LiveViewer } from "@/service/live/detail/liveDetailPort";
import type { ApiResponse } from "@/types/response/apiResponse";

/** 백엔드 ChatSenderRole */
export type ChatSenderRole = "VIEWER" | "HOST" | "SELLER" | "ADMIN";

/**
 * 채팅 메시지 한 개. live-service 도메인 모델 LiveChatMessage 를 그대로 옮겼다.
 * (임시) 응답 DTO 가 나오면 이름을 맞춘다.
 */
export type LiveChatMessage = {
  messageUuid: string;
  /** 보낸 쪽이 만든 ID. 내가 보낸 메시지가 목록에 두 번 들어가지 않게 하는 데 쓴다 */
  clientMessageId: string | null;
  liveUuid: string;
  type: "TEXT";
  sender: {
    userUuid: string | null;
    nickname: string;
    profileImageUrl: string | null;
    role: ChatSenderRole;
  };
  content: string;
  createdAt: string;
};

export type LiveChatSend = { clientMessageId: string; content: string };

/**
 * 라이브 채팅 (livestream)
 * - LIVE-23 GET  /api/v1/lives/{live_id}/chat-messages (시작 전)
 * - LIVE-24 POST /api/v1/lives/{live_id}/chat-messages (시작 전)
 * - 실시간은 LIVE-31 /ws (STOMP, 시작 전). 생기기 전까지 화면이 몇 초마다 다시 읽는다.
 */
export interface LiveChatPort {
  getMessages(viewer: LiveViewer, liveId: string): Promise<ApiResponse<LiveChatMessage[]>>;
  send(
    viewer: LiveViewer,
    liveId: string,
    message: LiveChatSend
  ): Promise<ApiResponse<LiveChatMessage>>;
}
