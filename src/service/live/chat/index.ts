import { apiMode } from "@/lib/apiMode";

import { liveChatApi } from "./liveChatApi";
import { liveChatMock } from "./liveChatMock";
import type { LiveChatPort } from "./liveChatPort";

/** LIVE-23·24 가 완료되면 true 로 바꾼다 */
const LIVE_CHAT_API_READY = false;

export function liveChatService(): LiveChatPort {
  return apiMode() === "api" && LIVE_CHAT_API_READY ? liveChatApi : liveChatMock;
}
