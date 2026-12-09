import { connection } from "next/server";

import { adminConsoleService } from "@/service/admin/console";

import { AdminHeader } from "./AdminHeader";

/** 헤더 데이터 읽기 (서버 상태·알림 수·관리자). <Suspense> 안에서 쓴다. */
export async function AdminHeaderData() {
  await connection();
  const response = await adminConsoleService().getConsole();
  return <AdminHeader console={response.data} />;
}
