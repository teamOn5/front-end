import { cacheLife, cacheTag } from "next/cache";

import { categoryMock } from "./categoryMock";
import type { Category, CategoryPort } from "./categoryPort";

/** API_MODE 에 맞는 구현. 진짜 구현(categoryApi.ts)이 생기면 apiMode() 로 고른다. */
export function categoryService(): CategoryPort {
  return categoryMock;
}

/** 카테고리는 자주 안 바뀌어서 캐시해 둔다. 바뀌면 updateTag("categories"). */
export async function getCachedCategories(): Promise<Category[]> {
  "use cache";
  cacheTag("categories");
  cacheLife("hours");

  const response = await categoryService().getCategories();
  return response.data ?? [];
}
