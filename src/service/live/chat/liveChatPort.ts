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
 * (목업 전용) 보내는 사람. 실제 API 는 토큰을 보고 서버가 역할(VIEWER·HOST·SELLER)을 정하므로 보내지 않는다.
 * 판매자 대시보드는 쇼핑몰 이름 + SELLER 로 보낸다. 없으면 시청자 "나".
 */
export type LiveChatSender = Pick<LiveChatMessage["sender"], "nickname" | "role">;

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
    message: LiveChatSend,
    sender?: LiveChatSender
  ): Promise<ApiResponse<LiveChatMessage>>;
}
