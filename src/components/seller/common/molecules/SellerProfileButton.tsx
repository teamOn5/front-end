import Link from "next/link";

import { Icon } from "@/components/shared/atoms/Icon";

/** 👤 진초록 원. 누르면 내 쇼핑몰 목록(/studio) */
export function SellerProfileButton({ href }: { href: string }) {
  return (
    <Link
      href={href}
      aria-label="내 쇼핑몰 목록"
      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-white transition-opacity hover:opacity-90"
    >
      <Icon name="user" size={19} />
    </Link>
  );
}
