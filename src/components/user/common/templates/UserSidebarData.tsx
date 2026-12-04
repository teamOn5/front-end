import { getCachedCategories } from "@/service/category";

import { UserSidebar } from "../organisms/UserSidebar";

/** 카테고리(캐시)를 읽어 사이드바에 넘긴다. */
export async function UserSidebarData() {
  const categories = await getCachedCategories();
  return <UserSidebar categories={categories} />;
}
