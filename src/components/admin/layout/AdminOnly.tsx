import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { authLinks } from "@/config/auth/links";
import { loginRequiredHref } from "@/config/auth/loginRequired";
import { isAdminRole } from "@/lib/auth/authRules";
import { readSession } from "@/lib/session";

/**
 * 관리자 화면 막기 (<Suspense> 안에서만 쓴다).
 * - 로그인 전 → 로그인 화면 (로그인 뒤 /admin 으로 돌아온다)
 * - 관리자 계정(MANAGER)이 아니면 → 홈
 * 역할은 로그인 때 서버가 준 role(세션)로만 판단한다.
 */
export async function AdminOnly({ children }: { children: ReactNode }) {
  const session = await readSession();
  if (!session?.accountUuid) {
    redirect(loginRequiredHref(authLinks.admin));
  }
  if (!isAdminRole(session.role)) redirect(authLinks.home);
  return children;
}
