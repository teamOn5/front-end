import { apiMode } from "@/lib/apiMode";

import { liveChatMock } from "./liveChatMock";
import { liveChatApi } from "./liveChatApi";
import type { LiveChatPort } from "./liveChatPort";

/** API_MODE=api 면 진짜 live-service, 아니면 가짜 */
export function liveChatService(): LiveChatPort {
  return apiMode() === "api" ? liveChatApi : liveChatMock;
}
