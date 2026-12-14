import { readsFallback } from "@/lib/apiFallback";
import { cacheLife, cacheTag } from "next/cache";

import { apiMode } from "@/lib/apiMode";

import { liveApi } from "./liveApi";
import { liveMock } from "./liveMock";
import type { LivePort, PopularLive } from "./livePort";

/** API_MODE 에 맞는 구현 */
export function liveService(): LivePort {
  return apiMode() === "api" ? readsFallback(liveApi, liveMock) : liveMock;
}

/** 홈 인기 라이브. 로그인과 상관없이 같으므로 잠깐 캐시한다. */
export async function getCachedPopularLives(): Promise<PopularLive[]> {
  "use cache";
  cacheTag("popular-lives");
  cacheLife("minutes");

  const response = await liveService().getPopularLives();
  return response.data ?? [];
}
