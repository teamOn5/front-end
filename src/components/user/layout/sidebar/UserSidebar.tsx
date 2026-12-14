"use client";

import { usePathname } from "next/navigation";

import { Badge } from "@/components/shared/ui/Badge";
import { NavItem } from "@/components/shared/sidebar/NavItem";
import { NavSection } from "@/components/shared/sidebar/NavSection";
import { useSidebar } from "@/components/shared/sidebar/SidebarProvider";
import { MypageSidebarNav } from "@/components/user/mypage/layout/MypageSidebarNav";
import { categoryHref, userMenu } from "@/config/user/navigation";
import type { Category } from "@/service/category/categoryPort";

type UserSidebarProps = {
  /** 카테고리가 비었을 때 보여 줄 안내 (읽는 중에는 없음) */
  emptyText?: string;
  categories: Category[];
};

/**
 * 유저 공통 사이드바 (로고 없음, 헤더 ☰ 로 열고 닫음)
 * 데스크톱: 헤더 아래 왼쪽에 붙어 있다. 모바일: 화면 위에 덮이는 서랍.
 * PARTNER(입점 셀러 센터) 카드는 나중에 추가.
 */
export function UserSidebar({ categories, emptyText }: UserSidebarProps) {
  const { desktopOpen, mobileOpen, closeMobile } = useSidebar();
  // 마이페이지(/mypage/**)에서는 마이페이지 전용 메뉴로 바꾼다
  const isMypage = usePathname().startsWith("/mypage");

  const nav = isMypage ? (
    <MypageSidebarNav onNavigate={closeMobile} />
  ) : (
    <nav aria-label="유저 메뉴" className="flex flex-col gap-8">
      <NavSection title="MENU">
        {userMenu.map((item) => (
          <li key={item.href}>
            <NavItem
              href={item.href}
              label={item.label}
              onNavigate={closeMobile}
              trailing={
                item.liveBadge ? (
                  <Badge tone="live" dot>
                    LIVE
                  </Badge>
                ) : undefined
              }
            />
          </li>
        ))}
      </NavSection>

      <NavSection title="CATEGORIES">
        {categories.length === 0 && emptyText && (
          <li className="px-3 py-1.5 text-xs text-neutral-500">{emptyText}</li>
        )}
        {categories.map((category) => (
          <li key={category.categoryId}>
            <NavItem
              href={categoryHref(category.categoryUuid)}
              label={category.name}
              size="sm"
              onNavigate={closeMobile}
            />
          </li>
        ))}
      </NavSection>
    </nav>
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
        <div className="sticky top-18 h-[calc(100dvh-4.5rem)] overflow-y-auto px-4 py-6">{nav}</div>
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
          <aside className="relative h-full w-72 max-w-[85vw] overflow-y-auto border-r border-line-soft bg-surface px-4 py-6 shadow-xl">
            {nav}
          </aside>
        </div>
      )}
    </>
  );
}
