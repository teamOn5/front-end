import { apiMode } from "@/lib/apiMode";
import { readSession } from "@/lib/session";
import { getCachedCategories } from "@/service/category";

import { UserSidebar } from "./UserSidebar";

/** 카테고리(캐시)를 읽어 사이드바에 넘긴다. 로그인하지 않아도 보인다. */
export async function UserSidebarData() {
  const session = apiMode() === "api" ? await readSession() : null;
  const categories = await getCachedCategories(session?.accessToken || null);
  return <UserSidebar categories={categories} emptyText="카테고리를 불러오지 못했어요" />;
}
