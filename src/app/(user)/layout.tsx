import type { ReactNode } from "react";

import { SidebarProvider } from "@/components/shared/providers/SidebarProvider";
import { UserShell } from "@/components/user/common/templates/UserShell";

/** 유저 영역 공통 틀: 헤더 + 토글 사이드바 + 푸터 */
export default function UserLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <UserShell>{children}</UserShell>
    </SidebarProvider>
  );
}
