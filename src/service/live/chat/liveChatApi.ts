import type { LiveViewer } from "@/service/live/detail/liveDetailPort";
import { gatewayClient } from "@/service/gatewayClient";

import type { LiveChatMessage, LiveChatPort } from "./liveChatPort";

function auth({ accessToken }: LiveViewer) {
  return { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined };
}

const path = (liveId: string) => `/api/v1/lives/${encodeURIComponent(liveId)}/chat-messages`;

/** 진짜 live-service 채팅 (LIVE-23, 24). 경로는 목록 그대로 */
export const liveChatApi: LiveChatPort = {
  getMessages(viewer, liveId) {
    return gatewayClient.get<LiveChatMessage[]>(path(liveId), auth(viewer));
  },
  send(viewer, liveId, message) {
    return gatewayClient.post<LiveChatMessage>(path(liveId), message, auth(viewer));
  },
};
