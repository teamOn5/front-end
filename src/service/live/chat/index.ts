import { apiMode } from "@/lib/apiMode";

import { liveChatMock } from "./liveChatMock";
import { liveChatWithFallback } from "./liveChatWithFallback";
import type { LiveChatPort } from "./liveChatPort";

/** API_MODE=api 면 진짜 live-service (내역 조회만 있고, 보내기는 "지원하지 않음"), 아니면 가짜 */
export function liveChatService(): LiveChatPort {
  return apiMode() === "api" ? liveChatWithFallback : liveChatMock;
}
