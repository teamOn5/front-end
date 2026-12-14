import { connection } from "next/server";

import { readSession } from "@/lib/session";
import { adminConsoleService } from "@/service/admin/console";

import { AdminHeader } from "./AdminHeader";

/** 헤더 데이터 읽기 (서버 상태·알림 수·관리자). <Suspense> 안에서 쓴다. */
export async function AdminHeaderData() {
  await connection();
  const session = await readSession();
  const response = await adminConsoleService().getConsole(
    session?.accountUuid
      ? { accountUuid: session.accountUuid, accessToken: session.accessToken }
      : undefined
  );
  return <AdminHeader console={response.data} />;
}
