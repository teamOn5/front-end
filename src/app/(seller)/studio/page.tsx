import { Suspense } from "react";

import { Logo } from "@/components/shared/atoms/Logo";
import { MyShopList } from "@/components/seller/studio/MyShopList";

/** /studio — 내 쇼핑몰 목록 + 직원 코드로 쇼핑몰 추가 (디자인 확정 전 임시 화면) */
export default function StudioHomePage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <Logo />
      <h1 className="mt-8 font-display text-2xl font-bold text-primary">내 쇼핑몰</h1>
      <p className="mt-1 text-sm text-neutral-500">
        관리할 쇼핑몰을 고르세요. 직원 코드로 쇼핑몰을 추가하는 화면은 디자인이 나오면 만듭니다.
      </p>
      <div className="mt-6">
        <Suspense fallback={<div className="h-24 rounded-2xl bg-white/60" />}>
          <MyShopList />
        </Suspense>
      </div>
    </main>
  );
}
