import { apiMode } from "@/lib/apiMode";
import { readSession } from "@/lib/session";
import { getCachedCategories } from "@/service/category";

import { UserSidebar } from "./UserSidebar";

/** 카테고리(캐시)를 읽어 사이드바에 넘긴다. 진짜 모드는 로그인 토큰이 있어야 읽힌다. */
export async function UserSidebarData() {
  const session = apiMode() === "api" ? await readSession() : null;
  const categories = await getCachedCategories(session?.accessToken || null);
  return (
    <UserSidebar
      categories={categories}
      // 카테고리 조회는 로그인해야 열린다
      emptyText={session ? "카테고리를 불러오지 못했어요" : "로그인하면 볼 수 있어요"}
    />
  );
}
