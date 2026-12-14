import Link from "next/link";

import { AccountMenu } from "@/components/shared/account/AccountMenu";
import { Icon } from "@/components/shared/ui/Icon";
import { userHeaderLinks } from "@/config/user/navigation";

/** 👤 진초록 원. 로그인했으면 [마이페이지 · 로그아웃], 아니면 마이페이지(로그인 안내) */
export function ProfileButton({ signedIn = false }: { signedIn?: boolean }) {
  const circle =
    "flex size-10 items-center justify-center rounded-full bg-primary text-white transition-opacity hover:opacity-90";
  if (signedIn) {
    return <AccountMenu triggerClassName={circle} trigger={<Icon name="user" size={19} />} />;
  }
  return (
    <Link href={userHeaderLinks.mypage} aria-label="마이페이지" className={circle}>
      <Icon name="user" size={19} />
    </Link>
  );
}
