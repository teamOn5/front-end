import { Suspense, type ReactNode } from "react";

import { SellerFooter } from "@/components/seller/layout/footer/SellerFooter";
import { SellerHeaderPending } from "@/components/seller/layout/header/SellerHeaderPending";
import { SellerHeaderData } from "@/components/seller/layout/header/SellerHeaderData";
import { SellerSidebarData } from "@/components/seller/layout/sidebar/SellerSidebarData";

type SellerShellProps = {
  params: Promise<{ shopUuid: string }>;
  children: ReactNode;
};

/**
 * 판매자 영역 공통 틀 (유저 틀과 같은 모양)
 * ┌──────────── 헤더 (☰ 로고 STUDIO 검색 … ) ────────────┐
 * │ 사이드바 │ 본문                                       │
 * │ (토글)   │ 푸터                                       │
 */
export function SellerShell({ params, children }: SellerShellProps) {
  return (
    <div className="flex min-h-dvh flex-col [--header-h:7.25rem] md:[--header-h:4.5rem]">
      <Suspense fallback={<SellerHeaderPending />}>
        <SellerHeaderData params={params} />
      </Suspense>

      <div className="flex flex-1">
        <Suspense
          fallback={
            <div className="hidden w-64 shrink-0 border-r border-line-soft bg-surface lg:block" />
          }
        >
          <SellerSidebarData params={params} />
        </Suspense>
        <div className="flex min-w-0 flex-1 flex-col">
          <main className="flex-1">{children}</main>
          <SellerFooter />
        </div>
      </div>
    </div>
  );
}
