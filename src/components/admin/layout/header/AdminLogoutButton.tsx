"use client";

import { signOut } from "next-auth/react";

import { AdminIcon } from "@/components/admin/common/AdminIcon";

/** 로그아웃 (유저 마이페이지와 같은 next-auth signOut) */
export function AdminLogoutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/admin/login" })}
      aria-label="로그아웃"
      className="flex size-10 items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-page hover:text-primary"
    >
      <AdminIcon name="logout" size={19} />
    </button>
  );
}
