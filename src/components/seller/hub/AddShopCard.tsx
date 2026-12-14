import Link from "next/link";

import { Icon } from "@/components/shared/ui/Icon";

/** 점선 카드: [+] 새 쇼핑몰 생성하기 / 초대코드로 참여하기 */
export function AddShopCard({
  href,
  title,
  description,
}: {
  href: string;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="group flex h-full min-h-48 flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-line bg-white/40 p-6 text-center transition-colors hover:border-secondary hover:bg-white"
    >
      <span className="grid size-11 place-items-center rounded-full border border-line bg-white text-neutral transition-colors group-hover:border-secondary group-hover:text-secondary">
        <Icon name="plus" size={20} />
      </span>
      <span className="text-lg font-medium text-neutral">{title}</span>
      <span className="text-xs text-neutral-500">{description}</span>
    </Link>
  );
}
