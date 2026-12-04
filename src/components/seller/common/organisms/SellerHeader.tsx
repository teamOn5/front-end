import { SidebarToggleButton } from "@/components/shared/molecules/SidebarToggleButton";
import { sellerLinks, studioHref } from "@/config/seller/navigation";
import type { MyShop } from "@/service/shop/shopPort";

import { SellerChip } from "../molecules/SellerChip";
import { SellerNotificationButton } from "../molecules/SellerNotificationButton";
import { SellerProfileButton } from "../molecules/SellerProfileButton";
import { SellerSearchBar } from "../molecules/SellerSearchBar";
import { StoreShortcutButton } from "../molecules/StoreShortcutButton";
import { StudioLogo } from "../molecules/StudioLogo";

type SellerHeaderProps = {
  shopUuid: string;
  /** 로그인·쇼핑몰 정보를 읽는 중이면 null (오른쪽을 비워 둔다) */
  viewer: {
    name: string;
    shop: MyShop;
    unreadCount: number;
  } | null;
};

/**
 * 판매자(STUDIO) 공통 헤더
 * [☰][LIVE PICK • STUDIO]  🔍 주문번호, 상품명, 고객 검색   [↗ 내 쇼핑몰 바로가기] 🔔 | 이름 [오너] 👤
 *
 * 반응형
 * - md 미만: 검색창이 두 번째 줄로 (헤더 높이 = --header-h, SellerShell)
 * - sm 미만: 바로가기 버튼은 사이드바 서랍으로 옮긴다
 * - xl 미만: 바로가기 버튼은 아이콘만, lg 미만: 이름 칩 숨김
 */
export function SellerHeader({ shopUuid, viewer }: SellerHeaderProps) {
  return (
    <header className="sticky top-0 z-40 h-(--header-h) shrink-0 border-b border-line-soft bg-page">
      <div className="flex h-16 items-center gap-3 px-4 md:h-18 md:gap-6 lg:px-6">
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <SidebarToggleButton />
          <StudioLogo href={studioHref(shopUuid)} />
        </div>

        <div className="hidden min-w-0 flex-1 md:block">
          <SellerSearchBar action={sellerLinks.search(shopUuid)} />
        </div>

        {viewer && (
          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="hidden sm:block">
              <StoreShortcutButton href={sellerLinks.storefront(shopUuid)} />
            </div>
            <SellerNotificationButton
              href={sellerLinks.notifications}
              unreadCount={viewer.unreadCount}
            />
            <div className="hidden lg:block">
              <SellerChip
                name={viewer.name}
                role={viewer.shop.role}
                staffNo={viewer.shop.staffNo}
              />
            </div>
            <SellerProfileButton href={sellerLinks.studioHome} />
          </div>
        )}
      </div>

      {/* 모바일: 검색창 두 번째 줄 */}
      <div className="px-4 pb-3 md:hidden">
        <SellerSearchBar action={sellerLinks.search(shopUuid)} />
      </div>
    </header>
  );
}
