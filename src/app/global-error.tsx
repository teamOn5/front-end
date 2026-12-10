"use client";

import { useEffect } from "react";

import "./globals.css";

/**
 * 맨 바깥 레이아웃까지 실패했을 때만 보이는 화면 (html · body 를 직접 그린다).
 * 공통 글꼴 · 헤더 없이 최소한으로 보여 준다.
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error("[전체 오류]", error);
  }, [error]);

  return (
    <html lang="ko">
      <body className="flex min-h-dvh items-center justify-center bg-page px-4 text-neutral">
        <title>오류가 발생했어요 | LIVE PICK</title>
        <section role="alert" className="w-full max-w-[460px] text-center">
          <p className="font-mono text-xs tracking-[0.2em] text-secondary">ERROR</p>
          <h1 className="mt-4 text-xl font-bold break-keep text-primary sm:text-2xl">
            일시적인 오류가 발생했습니다
          </h1>
          <p className="mt-2 text-sm leading-6 break-keep text-neutral-600">
            잠시 후 다시 시도해 주세요. 문제가 계속되면 고객센터로 문의해 주세요.
          </p>
          <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-center">
            {/* 레이아웃이 깨진 상태라 Link 대신 전체 새로고침으로 홈에 간다 */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              className="flex h-11 items-center justify-center rounded-xl border border-neutral-200 bg-white px-6 text-sm text-neutral-700"
            >
              홈으로
            </a>
            <button
              type="button"
              onClick={() => retry()}
              className="flex h-11 items-center justify-center rounded-xl bg-primary px-6 text-sm font-medium text-white"
            >
              다시 시도
            </button>
          </div>
        </section>
      </body>
    </html>
  );
}
