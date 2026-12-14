"use client";

import { useState } from "react";

import { loginRequiredFeature, loginRequiredMessage } from "@/config/auth/loginRequired";

import { NoticeDialog } from "./NoticeDialog";

/**
 * 로그인 화면에 뜨는 "로그인이 필요합니다" 창.
 * 비회원이 회원 전용 화면 · 기능에서 로그인 화면으로 왔을 때(required=1)만 보여 준다.
 */
export function LoginRequiredNotice({ callbackUrl }: { callbackUrl: string | null }) {
  const [open, setOpen] = useState(true);
  return (
    <NoticeDialog
      open={open}
      onClose={() => setOpen(false)}
      tone="login"
      title="로그인이 필요합니다"
      message={loginRequiredMessage(loginRequiredFeature(callbackUrl))}
      secondary={{ label: "홈으로", href: "/" }}
      primary={{ label: "로그인하기", onClick: () => setOpen(false) }}
    />
  );
}
