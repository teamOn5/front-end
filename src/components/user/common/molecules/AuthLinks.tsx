import Link from "next/link";

import { userAuthLinks } from "@/config/user/navigation";

/** 로그인 전: 로그인 | 회원가입 | 아이디찾기 | 비밀번호찾기 */
export function AuthLinks() {
  return (
    <nav
      aria-label="로그인 메뉴"
      className="flex h-9 items-center rounded-full border border-line-soft bg-page px-2 text-[13px] text-neutral-700"
    >
      {userAuthLinks.map((link, index) => (
        <span key={link.href} className="flex items-center">
          {index > 0 && <span className="h-3 w-px bg-line" aria-hidden="true" />}
          <Link href={link.href} className="px-2.5 hover:text-primary">
            {link.label}
          </Link>
        </span>
      ))}
    </nav>
  );
}
