import { connection } from "next/server";

import { readSession } from "@/lib/session";
import { adminConsoleService } from "@/service/admin/console";

import { AdminSidebar } from "./AdminSidebar";

/** 사이드바 데이터 읽기 (노드 표시·입점 대기 수·관리자). <Suspense> 안에서 쓴다. */
export async function AdminSidebarData() {
  await connection();
  const session = await readSession();
  const response = await adminConsoleService().getConsole(
    session?.accountUuid
      ? { accountUuid: session.accountUuid, accessToken: session.accessToken }
      : undefined
  );
  return <AdminSidebar console={response.data} />;
}
