import { cacheLife, cacheTag } from "next/cache";

import { apiMode } from "@/lib/apiMode";

import { categoryApi } from "./categoryApi";
import { categoryMock } from "./categoryMock";
import type { Category, CategoryPort } from "./categoryPort";

/** API_MODE 에 맞는 구현 (category-service, 게이트웨이 경유) */
export function categoryService(): CategoryPort {
  return apiMode() === "api" ? categoryApi : categoryMock;
}

/** 카테고리는 자주 안 바뀌어서 캐시해 둔다. 바뀌면 updateTag("categories"). */
export async function getCachedCategories(): Promise<Category[]> {
  "use cache";
  cacheTag("categories");
  cacheLife("hours");

  const response = await categoryService().getCategories();
  return response.data ?? [];
}
