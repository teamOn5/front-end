import { Suspense } from "react";

import { MyShopsBoard } from "@/components/seller/hub/MyShopsBoard";
import { StudioHubShell } from "@/components/seller/hub/StudioHubShell";

export const metadata = { title: "내 쇼핑몰 관리 | LIVE PICK" };

/** /studio — 내 쇼핑몰 관리 (오너·직원으로 속한 쇼핑몰을 골라 스튜디오로 이동) */
export default function StudioHomePage() {
  return (
    <StudioHubShell>
      <div className="mx-auto w-full max-w-[1280px] px-4 py-10 sm:px-6 sm:py-12 lg:px-10 lg:py-14">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-white/60" />}>
          <MyShopsBoard />
        </Suspense>
      </div>
    </StudioHubShell>
  );
}
