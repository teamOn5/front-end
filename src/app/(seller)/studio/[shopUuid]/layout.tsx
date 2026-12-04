import type { ReactNode } from "react";

import { SellerShell } from "@/components/seller/common/templates/SellerShell";
import { SidebarProvider } from "@/components/shared/providers/SidebarProvider";

type StudioLayoutProps = {
  children: ReactNode;
  params: Promise<{ shopUuid: string }>;
};

/**
 * 판매자 영역 공통 틀: 헤더 + 토글 사이드바 + 푸터
 * 이 폴더 아래에 화면(page.tsx)을 새로 만들면 자동으로 이 틀 안에 들어간다.
 */
export default function StudioLayout({ children, params }: StudioLayoutProps) {
  return (
    <SidebarProvider>
      <SellerShell params={params}>{children}</SellerShell>
    </SidebarProvider>
  );
}
