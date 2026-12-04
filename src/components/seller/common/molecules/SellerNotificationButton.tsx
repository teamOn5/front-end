import Link from "next/link";

import { Dot } from "@/components/shared/atoms/Dot";
import { Icon } from "@/components/shared/atoms/Icon";

/** 🔔 판매자 알림. 안 읽은 알림이 있으면 초록 점 */
export function SellerNotificationButton({
  href,
  unreadCount,
}: {
  href: string;
  unreadCount: number;
}) {
  return (
    <Link
      href={href}
      aria-label={unreadCount > 0 ? `알림 ${unreadCount}개 안 읽음` : "알림"}
      className="relative flex size-10 shrink-0 items-center justify-center rounded-full text-primary transition-colors hover:bg-surface"
    >
      <Icon name="bell" size={20} />
      {unreadCount > 0 && <Dot />}
    </Link>
  );
}
