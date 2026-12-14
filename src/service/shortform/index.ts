import { cacheLife, cacheTag } from "next/cache";

import { API_FALLBACK } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";
import { mockOk } from "@/service/mockOk";

import { shortformMock } from "./shortformMock";
import type { PopularShort, ShortformPort } from "./shortformPort";

/** API_MODE 에 맞는 구현. 진짜 구현(shortformApi.ts)이 생기면 apiMode() 로 고른다. */
export function shortformService(): ShortformPort {
  // 인기 숏폼 목록 API 가 없다 → 대체 데이터를 끄면 빈 목록
  return apiMode() === "api" && !API_FALLBACK
    ? { getPopularShorts: async () => mockOk([]) }
    : shortformMock;
}

/** 홈 인기 숏폼. 로그인과 상관없이 같으므로 잠깐 캐시한다. */
export async function getCachedPopularShorts(): Promise<PopularShort[]> {
  "use cache";
  cacheTag("popular-shorts");
  cacheLife("minutes");

  const response = await shortformService().getPopularShorts();
  return response.data ?? [];
}
