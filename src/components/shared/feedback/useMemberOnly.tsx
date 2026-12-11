"use client";

import { useState } from "react";

import { isMemberAction } from "@/actions/user/memberActions";

import { LoginRequiredDialog } from "./LoginRequiredDialog";

/**
 * 회원만 누를 수 있는 버튼. 회원이면 run 을 실행하고, 비회원이면 "로그인이 필요합니다" 창을 띄운다.
 * dialog 는 화면 어딘가에 한 번 그려 둔다.
 */
export function useMemberOnly(feature: string) {
  const [loginPath, setLoginPath] = useState<string | null>(null);

  const guard = async (run: () => void) => {
    if (await isMemberAction()) run();
    else setLoginPath(window.location.pathname + window.location.search);
  };

  const dialog = (
    <LoginRequiredDialog
      open={loginPath !== null}
      onClose={() => setLoginPath(null)}
      feature={feature}
      callbackPath={loginPath ?? "/"}
    />
  );

  return { guard, dialog };
}
