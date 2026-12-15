"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { signOutTo } from "@/lib/auth/signOutTo";

/** 오른쪽 위 프로필: 누르면 [마이페이지 · 로그아웃] */
export function AccountMenu({
  trigger,
  triggerClassName,
  callbackUrl = "/",
}: {
  trigger: ReactNode;
  triggerClassName: string;
  /** 로그아웃 뒤에 갈 화면 */
  callbackUrl?: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const itemClass =
    "block w-full rounded-lg px-3 py-2 text-left text-sm text-neutral-700 hover:bg-page hover:text-primary";

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={menuId}
        aria-label="내 계정 메뉴"
        className={triggerClassName}
      >
        {trigger}
      </button>
      {open && (
        <div
          id={menuId}
          className="absolute top-full right-0 z-50 mt-2 w-40 rounded-xl border border-line bg-white p-1.5 shadow-[0_16px_40px_-16px_rgba(19,56,38,0.35)]"
        >
          <Link href="/mypage" onClick={() => setOpen(false)} className={itemClass}>
            마이페이지
          </Link>
          <button type="button" onClick={() => signOutTo(callbackUrl)} className={itemClass}>
            로그아웃
          </button>
        </div>
      )}
    </div>
  );
}
