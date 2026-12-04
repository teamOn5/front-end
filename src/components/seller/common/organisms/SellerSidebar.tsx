"use client";

import { Badge } from "@/components/shared/atoms/Badge";
import { Icon } from "@/components/shared/atoms/Icon";
import { NavItem } from "@/components/shared/molecules/NavItem";
import { NavSection } from "@/components/shared/molecules/NavSection";
import { useSidebar } from "@/components/shared/providers/SidebarProvider";
import {
  sellerLinks,
  sellerOperatingMenu,
  sellerOwnerMenu,
  studioHref,
} from "@/config/seller/navigation";
import type { BroadcastHubStatus } from "@/service/live/livePort";
import type { MyShop } from "@/service/shop/shopPort";

import { BroadcastHubCard } from "../molecules/BroadcastHubCard";
import { ShopSwitcher } from "../molecules/ShopSwitcher";

type SellerSidebarProps = {
  shop: MyShop;
  shops: MyShop[];
  broadcastHub: BroadcastHubStatus;
};

/**
 * 판매자 공통 사이드바 (헤더 ☰ 로 열고 닫음)
 * 쇼핑몰 선택 → 운영 관리 → 오너 전용 메뉴(오너에게만) → BROADCAST HUB
 * 데스크톱: 헤더 아래 왼쪽에 붙어 있다. 모바일: 화면 위에 덮이는 서랍.
 */
export function SellerSidebar({ shop, shops, broadcastHub }: SellerSidebarProps) {
  const { desktopOpen, mobileOpen, closeMobile } = useSidebar();
  const isOwner = shop.role === "OWNER";

  const content = (
    <div className="flex min-h-full flex-col gap-6">
      <ShopSwitcher current={shop} shops={shops} onNavigate={closeMobile} />

      <nav aria-label="판매자 메뉴" className="flex flex-1 flex-col gap-7">
        <NavSection title="운영 관리">
          {sellerOperatingMenu.map((item) => (
            <li key={item.path || "home"}>
              <NavItem
                href={studioHref(shop.shopUuid, item.path)}
                label={item.label}
                icon={item.icon}
                exact={item.path === ""}
                activeDot={false}
                onNavigate={closeMobile}
                trailing={
                  item.liveBadge && shop.onAir ? <Badge tone="danger">LIVE</Badge> : undefined
                }
              />
            </li>
          ))}
        </NavSection>

        {isOwner && (
          <NavSection title="오너 전용 메뉴" badge={<Badge tone="owner">OWNER ONLY</Badge>}>
            {sellerOwnerMenu.map((item) => (
              <li key={item.path}>
                <NavItem
                  href={studioHref(shop.shopUuid, item.path)}
                  label={item.label}
                  icon={item.icon}
                  activeDot={false}
                  onNavigate={closeMobile}
                  trailing={<Badge tone="ownerTag">OWNER</Badge>}
                />
              </li>
            ))}
          </NavSection>
        )}
      </nav>

      <div className="flex flex-col gap-2">
        {/* 좁은 화면에서는 헤더 대신 여기서 */}
        <a
          href={sellerLinks.storefront(shop.shopUuid)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-10 items-center gap-2 rounded-xl bg-white/70 px-3.5 text-[13px] font-medium text-neutral-700 hover:text-primary sm:hidden"
        >
          <Icon name="externalLink" size={17} />내 쇼핑몰 바로가기
        </a>
        <BroadcastHubCard status={broadcastHub} />
      </div>
    </div>
  );

  return (
    <>
      {/* 데스크톱 */}
      <aside
        className={
          desktopOpen
            ? "hidden w-64 shrink-0 border-r border-line-soft bg-surface lg:block"
            : "hidden"
        }
      >
        <div className="sticky top-18 h-[calc(100dvh-4.5rem)] overflow-y-auto px-4 py-5">
          {content}
        </div>
      </aside>

      {/* 모바일 서랍 */}
      {mobileOpen && (
        <div className="fixed inset-x-0 top-(--header-h) bottom-0 z-30 lg:hidden">
          <button
            type="button"
            aria-label="메뉴 닫기"
            onClick={closeMobile}
            className="absolute inset-0 bg-neutral/30"
          />
          <aside className="relative h-full w-72 max-w-[85vw] overflow-y-auto border-r border-line-soft bg-surface px-4 py-5 shadow-xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
