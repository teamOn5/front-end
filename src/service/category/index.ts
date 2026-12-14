import { API_FALLBACK, withFallback } from "@/lib/apiFallback";
import { cacheLife, cacheTag } from "next/cache";

import { apiMode } from "@/lib/apiMode";

import { categoryApi } from "./categoryApi";
import { categoryMock } from "./categoryMock";
import type { Category, CategoryPort } from "./categoryPort";
import { categorySnapshot } from "./categorySnapshot";

/** 마지막으로 서버에서 읽은 카테고리 (서버가 켜져 있는 동안). 비회원에게도 보여 준다 */
const shared = globalThis as typeof globalThis & { __livepickCategoriesV1?: Category[] };

/** API_MODE 에 맞는 구현 (category-service, 게이트웨이 경유) */
export function categoryService(): CategoryPort {
  return apiMode() === "api" ? withFallback(categoryApi, categoryMock) : categoryMock;
}

/** 카테고리는 자주 안 바뀌어서 캐시해 둔다. 바뀌면 updateTag("categories"). */
export async function getCachedCategories(accessToken: string | null): Promise<Category[]> {
  "use cache";
  cacheTag("categories");

  const response = await categoryService().getCategories(accessToken);
  // 실패(서비스 꺼짐 · 로그인 전)한 빈 목록을 몇 시간씩 붙잡지 않는다
  if (response.data) {
    cacheLife("hours");
    if (apiMode() === "api") shared.__livepickCategoriesV1 = response.data;
    return response.data;
  }
  cacheLife("seconds");
  // 카테고리는 로그인 없이도 보여야 한다. 게이트웨이가 비회원 조회를 거절해서 대신 채운다
  return API_FALLBACK ? (shared.__livepickCategoriesV1 ?? categorySnapshot) : [];
}
