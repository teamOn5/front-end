import { Suspense } from "react";

import { AdminOnly } from "@/components/admin/layout/AdminOnly";
import { AdminShell } from "@/components/admin/layout/AdminShell";
import { SidebarProvider } from "@/components/shared/sidebar/SidebarProvider";

/**
 * 관리자 영역 공통 틀: 헤더 + 사이드바 + 푸터 (사용자·판매자 영역과 완전히 분리)
 * 관리자 계정(role MANAGER)으로 로그인해야만 들어올 수 있다 (AdminOnly). api 모드는 카테고리·쿠폰·라이브만 조회되고 나머지는 미지원.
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
