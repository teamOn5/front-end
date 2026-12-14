import { readsFallback } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";

import { liveInteractionApi } from "./liveInteractionApi";
import { liveInteractionMock } from "./liveInteractionMock";
import type { LiveInteractionPort } from "./liveInteractionPort";

/** API_MODE=api 면 진짜 live-service, 아니면 가짜 데이터 */
export function liveInteractionService(): LiveInteractionPort {
  return apiMode() === "api"
    ? readsFallback(liveInteractionApi, liveInteractionMock)
    : liveInteractionMock;
}
