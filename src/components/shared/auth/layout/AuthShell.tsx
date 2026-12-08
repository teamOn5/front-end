import type { ReactNode } from "react";

import { Logo } from "@/components/shared/logo/Logo";
import { PolicyLinks } from "@/components/shared/policy/PolicyLinks";
import { authCompanyInfo, authFooterLinks } from "@/config/auth/footer";

import { AuthHeaderNav } from "./AuthHeaderNav";

/**
 * 로그인 · 회원가입 · 계정 찾기 공통 틀 (구매자·셀러 공용)
 * ┌ 로고 ─────────── 홈으로 이동 · 로그인 · 고객센터 | 👤 ┐
 * │                  가운데 카드                          │
 * └ LIVEPICK • COMMERCE & SHORTS ─────────── 약관 링크 ──┘
 */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-[#f6f8f7]">
      <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white">
        <div className="mx-auto flex h-16 w-full max-w-[1280px] items-center justify-between gap-3 px-4 sm:h-20 sm:px-8 lg:px-12">
          {/* 작은 화면에서는 로고를 줄여 오른쪽 링크와 한 줄에 둔다 */}
          <div className="max-sm:[&_img]:!h-9">
            <Logo />
          </div>
          <AuthHeaderNav />
        </div>
      </header>

      <main className="flex flex-1 flex-col">{children}</main>

      <footer className="border-t border-neutral-200 bg-[#f6f8f7] px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
        <div className="mx-auto w-full max-w-[1184px]">
          <div className="flex flex-col gap-4 border-b border-neutral-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2">
              <span className="font-display text-base font-bold tracking-[-0.02em] text-primary">
                LIVEPICK
              </span>
              <span aria-hidden="true" className="size-1 rounded-full bg-neutral-300" />
              <span className="text-[11px] tracking-[0.08em] text-neutral-500">
                COMMERCE &amp; SHORTS
              </span>
            </p>
            <PolicyLinks links={authFooterLinks} className="text-xs sm:text-[13px]" />
          </div>
          <div className="flex flex-col gap-4 pt-5 text-[11px] leading-5 break-keep text-neutral-500 md:flex-row md:items-end md:justify-between">
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="text-neutral-700">{authCompanyInfo.registration}</p>
              <p>{authCompanyInfo.address}</p>
              <p>{authCompanyInfo.notice}</p>
            </div>
            <p className="shrink-0">{authCompanyInfo.copyright}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
