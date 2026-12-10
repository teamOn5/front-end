import Link from "next/link";
import type { ReactNode } from "react";

/**
 * 화면을 그리지 못했을 때(오류 · 없는 화면) 가운데에 보여 주는 안내 카드.
 * 서버 · 브라우저 어디서나 쓴다. 버튼은 children 으로 받는다.
 */
export function ErrorPanel({
  code,
  title,
  message,
  children,
}: {
  /** 큰 글씨 (예: 404, ERROR) */
  code: string;
  title: string;
  message: string;
  children?: ReactNode;
}) {
  return (
    <section
      role="alert"
      className="mx-auto flex w-full max-w-[520px] flex-col items-center px-4 py-16 text-center sm:py-24"
    >
      <p className="font-mono text-xs tracking-[0.2em] text-secondary">{code}</p>
      <span
        aria-hidden="true"
        className="mt-4 flex size-16 items-center justify-center rounded-full border border-danger/25 bg-danger/5 text-danger"
      >
        <svg
          viewBox="0 0 24 24"
          width={30}
          height={30}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.9}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7.5v5.5" />
          <path d="M12 16.5h.01" />
        </svg>
      </span>
      <h1 className="mt-5 font-display text-xl font-bold break-keep text-primary sm:text-2xl">
        {title}
      </h1>
      <p className="mt-2 text-sm leading-6 break-keep whitespace-pre-line text-neutral-600">
        {message}
      </p>
      <div className="mt-7 flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row">
        {children ?? (
          <Link
            href="/"
            className="flex h-11 items-center justify-center rounded-xl bg-primary px-6 text-sm font-medium text-white hover:bg-primary-800"
          >
            홈으로
          </Link>
        )}
      </div>
    </section>
  );
}

export const errorPanelButtonClass = {
  primary:
    "flex h-11 items-center justify-center rounded-xl bg-primary px-6 text-sm font-medium text-white hover:bg-primary-800",
  secondary:
    "flex h-11 items-center justify-center rounded-xl border border-neutral-200 bg-white px-6 text-sm text-neutral-700 hover:border-primary hover:text-primary",
};
