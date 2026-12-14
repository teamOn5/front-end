"use client";

import Link from "next/link";
import { useEffect } from "react";

import { ErrorPanel, errorPanelButtonClass } from "./ErrorPanel";

/**
 * error.tsx 공통 화면. 화면을 그리다 오류가 났을 때만 보인다.
 * 서버 오류 메시지는 운영에서 가려지므로(digest 만 온다) 사용자에게는 정해진 문구를 보여 준다.
 */
export function RouteErrorView({ error, retry }: { error: unknown; retry: () => void }) {
  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string"
      ? error.digest
      : null;

  useEffect(() => {
    console.error("[화면 오류]", error);
  }, [error]);

  return (
    <ErrorPanel
      code="ERROR"
      title="일시적인 오류가 발생했습니다"
      message={
        "화면을 불러오는 중 문제가 생겼어요.\n잠시 후 다시 시도해 주세요." +
        (digest ? `\n(오류 번호 ${digest})` : "")
      }
    >
      <Link href="/" className={errorPanelButtonClass.secondary}>
        홈으로
      </Link>
      <button type="button" onClick={() => retry()} className={errorPanelButtonClass.primary}>
        다시 시도
      </button>
    </ErrorPanel>
  );
}
