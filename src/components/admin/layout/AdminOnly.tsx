import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { authLinks } from "@/config/auth/links";
import { isAdminRole } from "@/lib/auth/authRules";
import { readSession } from "@/lib/session";

/**
 * 관리자 화면 막기 (<Suspense> 안에서만 쓴다).
 * - 로그인 전 → 관리자 로그인 화면
 * - 관리자 계정(MANAGER)이 아니면 → 관리자 로그인 화면(안내 문구)
 * 역할은 로그인 때 서버가 준 role(세션)로만 판단한다.
 */
export async function AdminOnly({ children }: { children: ReactNode }) {
  const session = await readSession();
  if (!session?.accountUuid) {
    redirect(authLinks.adminLogin);
  }
  if (!isAdminRole(session.role)) redirect(`${authLinks.adminLogin}?denied=1`);
  return children;
}
