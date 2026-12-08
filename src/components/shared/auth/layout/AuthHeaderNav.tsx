"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { Modal } from "@/components/shared/ui/Modal";
import { authLinks } from "@/config/auth/links";
import { supportPolicy } from "@/config/auth/footer";

import { AuthIcon } from "../AuthIcon";

const linkClass = "whitespace-nowrap py-2 hover:text-primary";

/** 오른쪽: 홈으로 이동 · 로그인(로그인 화면에서는 숨김) · 고객센터(모달) | 👤 */
export function AuthHeaderNav() {
  const pathname = usePathname();
  const [supportOpen, setSupportOpen] = useState(false);

  return (
    <>
      <nav
        aria-label="바로가기"
        className="flex items-center gap-3 text-[12px] text-neutral-700 sm:gap-7 sm:text-sm"
      >
        <Link href={authLinks.home} className={linkClass}>
          홈으로 이동
        </Link>
        {pathname !== authLinks.login && (
          <Link href={authLinks.login} className={linkClass}>
            로그인
          </Link>
        )}
        <button type="button" onClick={() => setSupportOpen(true)} className={linkClass}>
          고객센터
        </button>
        <span aria-hidden="true" className="hidden h-4 w-px bg-line sm:block" />
        <Link
          href={authLinks.login}
          aria-label="로그인"
          className="hidden size-9 items-center justify-center rounded-full bg-neutral-100 text-neutral-700 hover:text-primary sm:flex"
        >
          <AuthIcon name="user" size={20} />
        </Link>
      </nav>

      <Modal open={supportOpen} onClose={() => setSupportOpen(false)} title={supportPolicy.title}>
        {supportPolicy.sections.map((section) => (
          <section key={section.heading} className="mb-4 last:mb-0">
            <h3 className="mb-1 font-semibold text-neutral">{section.heading}</h3>
            <p>{section.body}</p>
          </section>
        ))}
      </Modal>
    </>
  );
}
