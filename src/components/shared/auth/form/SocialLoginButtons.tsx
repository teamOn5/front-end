"use client";

import { useState } from "react";

import { cn } from "@/lib/cn";

import { AuthIcon, GoogleLogo } from "../AuthIcon";

/**
 * 카카오 · 구글 간편 로그인/가입 버튼.
 * (임시) auth-service 에 소셜 로그인 API 가 아직 없다 → 누르면 준비 중 안내만 한다.
 * 백엔드가 생기면 next-auth Kakao/Google provider 를 붙이고 onClick 에서 signIn("kakao") 등을 부른다.
 */
export function SocialLoginButtons({
  variant = "login",
  className,
}: {
  variant?: "login" | "signup";
  className?: string;
}) {
  const [notice, setNotice] = useState("");
  const label = variant === "login" ? "로그인" : "계속하기";

  function notReady(provider: string) {
    setNotice(
      `${provider} 간편 ${variant === "login" ? "로그인" : "가입"}은 준비 중이에요. 아이디로 진행해 주세요.`
    );
  }

  const base =
    "flex min-w-0 items-center justify-center gap-2 rounded-xl text-[13px] font-medium transition";

  return (
    <div className={className}>
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => notReady("카카오")}
          className={cn(
            base,
            "bg-[#FEE500] text-[#191919] hover:brightness-95",
            variant === "login" ? "h-10" : "h-11 sm:h-12"
          )}
        >
          <AuthIcon name="kakao" size={17} />
          {variant === "login" ? "카카오 로그인" : `카카오로 ${label}`}
        </button>
        <button
          type="button"
          onClick={() => notReady("구글")}
          className={cn(
            base,
            "border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300",
            variant === "login" ? "h-10" : "h-11 sm:h-12"
          )}
        >
          <GoogleLogo size={16} />
          {variant === "login" ? "구글 로그인" : `구글로 ${label}`}
        </button>
      </div>
      {notice && (
        <p role="status" className="mt-2 text-center text-[11.5px] text-neutral-500">
          {notice}
        </p>
      )}
    </div>
  );
}
