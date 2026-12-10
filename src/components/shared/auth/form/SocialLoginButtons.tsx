"use client";

import { useState, useTransition } from "react";

import { startSocialLoginAction } from "@/actions/auth/authActions";
import { cn } from "@/lib/cn";
import type { OAuthProvider } from "@/service/auth/authPort";

import { AuthIcon, GoogleLogo } from "../AuthIcon";

/**
 * 카카오 · 구글 간편 로그인/가입 버튼.
 * 제공자 화면으로 이동했다가 /login/oauth/{provider} 로 돌아온다.
 * 설정이 없거나 가짜 모드면 준비 중 안내만 한다.
 */
export function SocialLoginButtons({
  variant = "login",
  signUpAs = "MEMBER",
  className,
}: {
  variant?: "login" | "signup";
  signUpAs?: "MEMBER" | "SELLER";
  className?: string;
}) {
  const [notice, setNotice] = useState("");
  const [pending, startTransition] = useTransition();
  const label = variant === "login" ? "로그인" : "계속하기";

  function start(provider: OAuthProvider) {
    setNotice("");
    startTransition(async () => {
      const result = await startSocialLoginAction(provider, signUpAs);
      if (result.ok) window.location.assign(result.data);
      else setNotice(result.message);
    });
  }

  const base =
    "flex min-w-0 items-center justify-center gap-2 rounded-xl text-[13px] font-medium transition";

  return (
    <div className={className}>
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => start("kakao")}
          disabled={pending}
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
          onClick={() => start("google")}
          disabled={pending}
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
