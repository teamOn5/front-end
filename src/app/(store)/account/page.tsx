"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";

export default function AccountPage() {
  const { status } = useSession();

  return (
    <section className="mx-auto w-full max-w-[640px] px-4 py-16 md:px-16">
      <h1 className="text-[28px] font-bold leading-[41px] text-ink">계정</h1>
      {status === "authenticated" ? (
        <>
          <p className="mt-3 text-[14px] leading-5 text-muted">로그인된 구매자 계정입니다.</p>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="mt-8 flex h-12 w-[160px] items-center justify-center rounded-full bg-surface-inverse text-[14px] font-bold text-on-media"
          >
            로그아웃
          </button>
        </>
      ) : (
        <Link
          href="/login"
          className="mt-8 flex h-[52px] w-[204px] items-center justify-center rounded-full bg-brand-primary text-[14px] font-bold text-on-primary"
        >
          로그인
        </Link>
      )}
    </section>
  );
}
