import { Suspense } from "react";

import { AdminOnly } from "@/components/admin/layout/AdminOnly";
import { AdminShell } from "@/components/admin/layout/AdminShell";
import { SidebarProvider } from "@/components/shared/sidebar/SidebarProvider";

/**
 * 관리자 영역 공통 틀: 헤더 + 사이드바 + 푸터 (사용자·판매자 영역과 완전히 분리)
 * 관리자 계정(role MANAGER)으로 로그인해야만 들어올 수 있다 (AdminOnly). 쿠폰 현황 말고는 데이터가 전부 가짜.
 */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={null}>
      <AdminOnly>
        <SidebarProvider>
          <AdminShell>{children}</AdminShell>
        </SidebarProvider>
      </AdminOnly>
    </Suspense>
  );
}
