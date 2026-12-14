import { readsFallback } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";

import { liveDetailApi } from "./liveDetailApi";
import { liveDetailMock } from "./liveDetailMock";
import type { LiveDetailPort } from "./liveDetailPort";

/**
 * API_MODE=api 면 진짜 live-service (LIVE-18·19 는 완료된 API).
 * 상세는 로그인 사용자마다 다르고(isReserved) 시청자 수가 계속 바뀌어서 캐시하지 않는다.
 */
export function liveDetailService(): LiveDetailPort {
  return apiMode() === "api" ? readsFallback(liveDetailApi, liveDetailMock) : liveDetailMock;
}
