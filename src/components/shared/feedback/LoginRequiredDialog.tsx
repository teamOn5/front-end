"use client";

import { loginHref, loginRequiredMessage } from "@/config/auth/loginRequired";

import { NoticeDialog } from "./NoticeDialog";

/**
 * 비회원이 회원 전용 기능을 눌렀을 때 그 자리에서 띄우는 "로그인이 필요합니다" 창.
 * [취소] 는 창만 닫고, [로그인하기] 는 로그인 화면으로 간다 (로그인하면 callbackPath 로 돌아온다).
 */
export function LoginRequiredDialog({
  open,
  onClose,
  feature,
  callbackPath,
  onCancel,
}: {
  open: boolean;
  onClose: () => void;
  /** "라이브 시청" → "라이브 시청 기능은 로그인 후 이용하실 수 있습니다." */
  feature: string;
  callbackPath: string;
  /** 취소를 눌렀을 때 닫기 말고 할 일 (예: 이전 화면으로) */
  onCancel?: () => void;
}) {
  return (
    <NoticeDialog
      open={open}
      onClose={onClose}
      tone="login"
      title="로그인이 필요합니다"
      message={loginRequiredMessage(feature)}
      secondary={{ label: "취소", onClick: onCancel ?? onClose }}
      primary={{ label: "로그인하기", href: loginHref(callbackPath) }}
    />
  );
}
