"use client";

import { useRouter } from "next/navigation";

import { LoginRequiredDialog } from "@/components/shared/feedback/LoginRequiredDialog";

/**
 * 비회원이 라이브 상세 주소로 바로 들어왔을 때 (홈 · 검색 · 쇼핑몰 · 주소 직접 입력).
 * 로그인 화면으로 바로 보내지 않고 "로그인이 필요합니다" 창에서 고르게 한다.
 * 취소하면 이전 화면으로, 이전 화면이 없으면 라이브 목록으로 간다.
 */
export function LiveLoginGate({ liveId }: { liveId: string }) {
  const router = useRouter();
  const leave = () => {
    if (window.history.length > 1) router.back();
    else router.replace("/lives");
  };
  return (
    <LoginRequiredDialog
      open
      onClose={leave}
      onCancel={leave}
      feature="라이브 시청"
      callbackPath={`/lives/${liveId}`}
    />
  );
}
