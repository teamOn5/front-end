import { Suspense, type ReactNode } from "react";

import { SellerFooter } from "@/components/seller/layout/footer/SellerFooter";

import { StudioHubHeader } from "./StudioHubHeader";
import { StudioHubHeaderData } from "./StudioHubHeaderData";

/**
 * 쇼핑몰을 고르기 전 화면의 틀 (사이드바 없음)
 * [LIVE PICK • SELLER STUDIO .............. 🔔 (김민서 님 · SELLER)]
 * 본문 / 판매자 공통 푸터
 */
export function StudioHubShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-page">
      <Suspense fallback={<StudioHubHeader viewer={null} />}>
        <StudioHubHeaderData />
      </Suspense>
      <main className="flex-1">{children}</main>
      <SellerFooter />
    </div>
  );
}
