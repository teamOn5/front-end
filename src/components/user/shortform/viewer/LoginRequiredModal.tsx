"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

/**
 * 비회원이 회원 기능(좋아요·댓글·장바구니·구매·구독)을 누르면 뜨는 안내.
 * 브라우저 기본 <dialog> — ESC·바깥 클릭·취소로 닫힌다.
 */
export function LoginRequiredModal({
  open,
  onClose,
  loginHref,
}: {
  open: boolean;
  onClose: () => void;
  loginHref: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      aria-labelledby="shortform-login-title"
      className="m-auto w-[calc(100%-2rem)] max-w-[340px] rounded-2xl bg-white p-6 text-center shadow-xl backdrop:bg-neutral/30 backdrop:backdrop-blur-sm"
    >
      <h2 id="shortform-login-title" className="text-lg font-bold text-neutral">
        로그인이 필요합니다
      </h2>
      <p className="mt-2 text-sm leading-6 text-neutral-500">
        좋아요·댓글·장바구니·구매는
        <br />
        로그인 후 이용할 수 있어요.
      </p>
      <div className="mt-6 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onClose}
          className="h-11 rounded-xl bg-surface text-sm font-medium text-neutral hover:bg-tertiary"
        >
          취소
        </button>
        <Link
          href={loginHref}
          className="flex h-11 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-white hover:bg-primary-800"
        >
          로그인하기
        </Link>
      </div>
    </dialog>
  );
}
