import Link from "next/link";

import { userAuthLinks } from "@/config/user/navigation";

/** 좁은 화면(lg 미만)에서 로그인 링크 4개 대신 보이는 "로그인" 버튼 */
export function LoginButton() {
  const login = userAuthLinks[0];
  return (
    <Link
      href={login.href}
      className="flex h-9 items-center rounded-full border border-line-soft bg-page px-3.5 text-[13px] font-medium text-primary hover:bg-tertiary"
    >
      {login.label}
    </Link>
  );
}
