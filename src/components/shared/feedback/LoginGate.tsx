"use client";

import { useRouter } from "next/navigation";

import { LoginRequiredDialog } from "./LoginRequiredDialog";

/**
 * 비회원이 회원 전용 화면에 주소로 바로 들어왔을 때 띄우는 "로그인이 필요합니다" 창.
 * 로그인 화면으로 바로 보내지 않고 고르게 한다: [로그인하기] → 로그인 후 이 화면으로, [취소] → 이전 화면.
 * 이전 화면이 없으면 fallbackHref 로 간다.
 */
export function LoginGate({
  feature,
  callbackPath,
  fallbackHref = "/",
}: {
  /** "라이브 시청" → "라이브 시청 기능은 로그인 후 이용하실 수 있습니다." */
  feature: string;
  callbackPath: string;
  fallbackHref?: string;
}) {
  const router = useRouter();
  const leave = () => {
    if (window.history.length > 1) router.back();
    else router.replace(fallbackHref);
  };
  return (
    <LoginRequiredDialog
      open
      onClose={leave}
      onCancel={leave}
      feature={feature}
      callbackPath={callbackPath}
    />
  );
}
