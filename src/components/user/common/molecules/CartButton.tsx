import Link from "next/link";

import { CountBadge } from "@/components/shared/atoms/CountBadge";
import { Icon } from "@/components/shared/atoms/Icon";
import { userHeaderLinks } from "@/config/user/navigation";

/** 🛍 장바구니. 담은 개수가 있으면 숫자 표시 */
export function CartButton({ itemCount }: { itemCount: number }) {
  return (
    <Link
      href={userHeaderLinks.cart}
      aria-label={itemCount > 0 ? `장바구니 ${itemCount}개` : "장바구니"}
      className="relative flex size-10 items-center justify-center rounded-full border border-line-soft bg-page text-primary transition-colors hover:bg-tertiary"
    >
      <Icon name="bag" size={19} />
      <CountBadge count={itemCount} />
    </Link>
  );
}
