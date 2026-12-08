import type { ReactNode } from "react";

import { AuthShell } from "@/components/shared/auth/layout/AuthShell";

/** 로그인 · 회원가입 · 계정 찾기 공통 틀 (구매자·셀러 공용, 사이드바 없음) */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return <AuthShell>{children}</AuthShell>;
}
