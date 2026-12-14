"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { DashboardIcon } from "./DashboardIcon";

/** 서버에서 대시보드 숫자를 다시 받아온다 (페이지 전체를 새로 읽지 않고 데이터만) */
export function RefreshButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      onClick={() => startTransition(() => router.refresh())}
      disabled={pending}
      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-xs font-semibold text-neutral-700 transition-colors hover:border-secondary-500 hover:text-primary disabled:opacity-60"
    >
      <DashboardIcon name="refresh" size={14} className={pending ? "animate-spin" : undefined} />
      {pending ? "새로고치는 중" : "새로고침"}
    </button>
  );
}
