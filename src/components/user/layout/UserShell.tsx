import { Suspense, type ReactNode } from "react";

import { UserFooter } from "@/components/user/layout/footer/UserFooter";
import { UserHeader } from "@/components/user/layout/header/UserHeader";
import { UserHeaderData } from "@/components/user/layout/header/UserHeaderData";
import { UserSidebar } from "@/components/user/layout/sidebar/UserSidebar";
import { UserSidebarData } from "@/components/user/layout/sidebar/UserSidebarData";

/**
 * 유저 영역 공통 틀
 * ┌──────────── 헤더 (☰ 로고 검색 … ) ────────────┐
 * │ 사이드바 │ 본문                                │
 * │ (토글)   │ 푸터                                │
 */
export function UserShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col [--header-h:7.25rem] md:[--header-h:4.5rem]">
      <Suspense fallback={<UserHeader viewer={null} pending />}>
        <UserHeaderData />
      </Suspense>

      <div className="flex flex-1">
        {/* 로그인 확인을 기다리는 동안에도 같은 모양의 사이드바를 보여 준다 */}
        <Suspense fallback={<UserSidebar categories={[]} />}>
          <UserSidebarData />
        </Suspense>
        <div className="flex min-w-0 flex-1 flex-col">
          <main className="flex-1">{children}</main>
          <UserFooter />
        </div>
      </div>
    </div>
  );
}
