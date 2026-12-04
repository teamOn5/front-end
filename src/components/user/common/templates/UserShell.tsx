import { Suspense, type ReactNode } from "react";

import { UserFooter } from "../organisms/UserFooter";
import { UserHeader } from "../organisms/UserHeader";
import { UserHeaderData } from "./UserHeaderData";
import { UserSidebarData } from "./UserSidebarData";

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
        <UserSidebarData />
        <div className="flex min-w-0 flex-1 flex-col">
          <main className="flex-1">{children}</main>
          <UserFooter />
        </div>
      </div>
    </div>
  );
}
