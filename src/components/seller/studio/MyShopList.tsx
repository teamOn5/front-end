import Link from "next/link";
import { redirect } from "next/navigation";

import { Badge } from "@/components/shared/ui/Badge";
import { Icon } from "@/components/shared/ui/Icon";
import { sellerLinks, studioHref } from "@/config/seller/navigation";
import { apiMode } from "@/lib/apiMode";
import { readSession } from "@/lib/session";
import { MOCK_SELLER_ACCOUNT_UUID } from "@/service/profile/profileData";
import { shopService } from "@/service/shop";

/**
 * 내 쇼핑몰 목록 (임시 화면). "직원 코드로 쇼핑몰 추가" 디자인이 나오면 이 화면을 바꾼다.
 * (<Suspense> 안에서만 쓴다)
 */
export async function MyShopList() {
  const session = await readSession();
  const accountUuid =
    session?.accountUuid ?? (apiMode() === "mock" ? MOCK_SELLER_ACCOUNT_UUID : null);
  if (!accountUuid) redirect("/login");

  const shops = (await shopService().getMyShops(accountUuid)).data ?? [];

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {shops.map((shop) => (
        <li key={shop.shopUuid}>
          <Link
            href={studioHref(shop.shopUuid)}
            className="flex items-center gap-3 rounded-2xl border border-line-soft bg-white p-4 transition-colors hover:border-secondary"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-deep text-white">
              <Icon name="store" size={20} />
            </span>
            <span className="min-w-0 flex-1 truncate font-semibold text-primary">{shop.name}</span>
            <Badge tone={shop.role === "OWNER" ? "owner" : "staff"}>
              {shop.role === "OWNER" ? "오너" : "직원"}
            </Badge>
          </Link>
        </li>
      ))}
      <li>
        <Link
          href={sellerLinks.apply}
          className="flex h-full min-h-[76px] items-center justify-center gap-2 rounded-2xl border border-dashed border-line p-4 text-sm text-neutral-500 hover:border-secondary hover:text-primary"
        >
          <Icon name="plus" size={18} />새 쇼핑몰 입점 신청
        </Link>
      </li>
    </ul>
  );
}
