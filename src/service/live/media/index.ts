import { readsFallback } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";

import { liveMediaApi } from "./liveMediaApi";
import { liveMediaMock } from "./liveMediaMock";
import type { LiveMediaPort } from "./liveMediaPort";

/**
 * live-service 미디어 업로드는 완료된 API 라 API_MODE=api 면 바로 진짜를 쓴다.
 * (게이트웨이에 /api/v1/media/** 경로가 열려 있어야 한다)
 */
const LIVE_MEDIA_API_READY = true;

export function liveMediaService(): LiveMediaPort {
  return apiMode() === "api" && LIVE_MEDIA_API_READY
    ? readsFallback(liveMediaApi, liveMediaMock)
    : liveMediaMock;
}
