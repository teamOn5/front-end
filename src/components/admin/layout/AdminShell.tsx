import { Suspense, type ReactNode } from "react";

import { UserFooter } from "@/components/user/layout/footer/UserFooter";

import { AdminHeader } from "./header/AdminHeader";
import { AdminHeaderData } from "./header/AdminHeaderData";
import { AdminSidebarData } from "./sidebar/AdminSidebarData";

/**
 * 관리자 영역 공통 틀 (유저·판매자 틀과 같은 모양)
 * ┌──────────── 헤더 (LIVE PICK PROD | SUPER ADMIN CONSOLE … ) ────────────┐
 * │ 사이드바 │ 본문                                                         │
 * │          │ 푸터 (사용자 화면과 같은 공통 푸터)                           │
 */
export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col [--header-h:7.25rem] md:[--header-h:4.5rem]">
      <Suspense fallback={<AdminHeader console={null} />}>
        <AdminHeaderData />
      </Suspense>

      <div className="flex flex-1">
        <Suspense
          fallback={
            <div className="hidden w-64 shrink-0 border-r border-line-soft bg-surface lg:block" />
          }
        >
          <AdminSidebarData />
        </Suspense>
        <div className="flex min-w-0 flex-1 flex-col">
          <main className="flex-1">{children}</main>
          {/* 디자인: 사용자·판매자 화면과 같은 LIVE PICK 공통 푸터를 그대로 쓴다 */}
          <UserFooter />
        </div>
      </div>
    </div>
  );
}
