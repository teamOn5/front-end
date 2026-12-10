"use client";

import Link from "next/link";
import { useEffect, useId, useRef } from "react";

import { cn } from "@/lib/cn";

export type NoticeTone = "login" | "error" | "success";

export type NoticeAction =
  | { label: string; href: string; onClick?: never }
  | { label: string; onClick: () => void; href?: never };

type NoticeDialogProps = {
  open: boolean;
  onClose: () => void;
  /** login: 자물쇠(로그인 필요) · error: 느낌표(오류) · success: 체크(완료) */
  tone: NoticeTone;
  title: string;
  message: string;
  /** 진한 버튼 (없으면 "확인" = 닫기) */
  primary?: NoticeAction;
  /** 흰 버튼 */
  secondary?: NoticeAction;
  /** 화면 아래 작은 글씨 (예: 오류 번호) */
  detail?: string;
};

const actionClass = {
  primary:
    "flex h-11 w-full shrink-0 items-center justify-center rounded-xl bg-primary max-sm:order-first px-4 text-sm font-medium text-white hover:bg-primary-800",
  secondary:
    "flex h-11 w-full shrink-0 items-center justify-center rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-700 hover:border-primary hover:text-primary",
};

/**
 * href 버튼은 이동만 한다 (onClose 를 부르지 않는다 → 취소용 onClose 가 같이 실행되지 않게).
 * 대신 창(dialog)은 조용히 닫는다: 열린 채로 이동하면 다음 화면이 눌리지 않는다.
 */
function ActionButton({
  action,
  kind,
  closeSilently,
}: {
  action: NoticeAction;
  kind: "primary" | "secondary";
  closeSilently: () => void;
}) {
  if (action.href !== undefined) {
    return (
      <Link href={action.href} onClick={closeSilently} className={actionClass[kind]}>
        {action.label}
      </Link>
    );
  }
  return (
    <button type="button" onClick={action.onClick} className={actionClass[kind]}>
      {action.label}
    </button>
  );
}

function ToneIcon({ tone }: { tone: NoticeTone }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={26}
      height={26}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {tone === "success" ? (
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      ) : tone === "login" ? (
        <>
          <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
          <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
          <path d="M12 14.5v2.5" />
        </>
      ) : (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7.5v5.5" />
          <path d="M12 16.5h.01" />
        </>
      )}
    </svg>
  );
}

/**
 * 공통 안내 창 (로그인 필요 · 오류). 브라우저 기본 <dialog> 를 쓴다.
 * ESC, 바깥 클릭, 버튼으로 닫힌다. 오류가 날 때만 띄운다.
 */
export function NoticeDialog({
  open,
  onClose,
  tone,
  title,
  message,
  primary,
  secondary,
  detail,
}: NoticeDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  // 한 화면에 창이 여러 개 있어도 제목·내용 id 가 겹치지 않게 한다
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const messageId = `${baseId}-message`;

  /** true 면 다음 close 이벤트에서 onClose 를 부르지 않는다 (링크 이동 · 화면 숨김) */
  const silentRef = useRef(false);

  const closeSilently = () => {
    const dialog = ref.current;
    if (!dialog?.open) return;
    silentRef.current = true;
    dialog.close();
  };

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    // 다른 화면으로 가서 이 화면이 숨겨지거나(Next.js 가 이전 화면을 살려 둔다) 사라지면 창을 닫는다.
    // 열린 모달 창이 숨은 채 남으면 새 화면 전체가 눌리지 않는다.
    return () => {
      if (dialog.open) {
        silentRef.current = true;
        dialog.close();
      }
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={() => {
        if (silentRef.current) {
          silentRef.current = false;
          return;
        }
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      aria-labelledby={titleId}
      aria-describedby={messageId}
      className="m-auto w-[calc(100%-2rem)] max-w-[420px] overflow-hidden rounded-2xl border border-neutral-200 bg-white p-0 text-neutral shadow-2xl backdrop:bg-neutral/45"
    >
      <div className="flex flex-col items-center px-5 pt-8 pb-6 text-center sm:px-7">
        <span
          className={cn(
            "flex size-14 items-center justify-center rounded-full border",
            tone === "error"
              ? "border-danger/25 bg-danger/5 text-danger"
              : "border-tertiary bg-[#f0faf2] text-primary"
          )}
        >
          <ToneIcon tone={tone} />
        </span>
        <h2
          id={titleId}
          className="mt-4 font-display text-lg font-bold break-keep text-neutral sm:text-xl"
        >
          {title}
        </h2>
        <p
          id={messageId}
          className="mt-2 text-sm leading-6 break-keep whitespace-pre-line text-neutral-600"
        >
          {message}
        </p>
        <div className="mt-6 grid w-full gap-2 sm:grid-flow-col sm:auto-cols-fr">
          {secondary && (
            <ActionButton action={secondary} kind="secondary" closeSilently={closeSilently} />
          )}
          <ActionButton
            action={primary ?? { label: "확인", onClick: onClose }}
            kind="primary"
            closeSilently={closeSilently}
          />
        </div>
        {detail && <p className="mt-4 font-mono text-[10.5px] text-neutral-400">{detail}</p>}
      </div>
    </dialog>
  );
}
