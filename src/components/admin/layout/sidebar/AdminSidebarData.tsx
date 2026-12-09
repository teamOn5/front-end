import { connection } from "next/server";

import { adminConsoleService } from "@/service/admin/console";

import { AdminSidebar } from "./AdminSidebar";

/** 사이드바 데이터 읽기 (노드 표시·입점 대기 수·관리자). <Suspense> 안에서 쓴다. */
export async function AdminSidebarData() {
  await connection();
  const response = await adminConsoleService().getConsole();
  return <AdminSidebar console={response.data} />;
}
