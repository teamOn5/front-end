import Link from "next/link";

import { Dot } from "@/components/shared/atoms/Dot";
import { Icon } from "@/components/shared/atoms/Icon";
import { userHeaderLinks } from "@/config/user/navigation";

/** 🔔 안 읽은 알림이 있으면 초록 점 */
export function NotificationButton({ unreadCount }: { unreadCount: number }) {
  return (
    <Link
      href={userHeaderLinks.notifications}
      aria-label={unreadCount > 0 ? `알림 ${unreadCount}개 안 읽음` : "알림"}
      className="relative flex size-10 items-center justify-center rounded-full border border-line-soft bg-page text-primary transition-colors hover:bg-tertiary"
    >
      <Icon name="bell" size={19} />
      {unreadCount > 0 && <Dot />}
    </Link>
  );
}
