import Link from "next/link";

import { Icon } from "@/components/shared/atoms/Icon";
import { userHeaderLinks } from "@/config/user/navigation";

/** 👤 진초록 원. 누르면 마이페이지 */
export function ProfileButton() {
  return (
    <Link
      href={userHeaderLinks.mypage}
      aria-label="마이페이지"
      className="flex size-10 items-center justify-center rounded-full bg-primary text-white transition-opacity hover:opacity-90"
    >
      <Icon name="user" size={19} />
    </Link>
  );
}
