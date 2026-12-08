"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/cn";
import { SHOP_TABS, shopHref } from "@/lib/shop/shopRoutes";

/** 홈 · 라이브 · 전체 상품 · 숏폼 · 공지사항 · 스토어 정보 (모바일은 가로 스크롤) */
export function ShopTabs({ shopUuid }: { shopUuid: string }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="스토어 메뉴"
      className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0"
    >
      <ul className="flex min-w-max gap-5 sm:gap-7">
        {SHOP_TABS.map((tab) => {
          const href = shopHref(shopUuid, tab.key);
          const active = decodeURIComponent(pathname) === decodeURIComponent(href);
          return (
            <li key={tab.key}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative inline-flex h-11 items-center text-[13px] transition-colors",
                  active
                    ? "font-bold text-neutral after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-primary"
                    : "text-neutral-500 hover:text-neutral"
                )}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
