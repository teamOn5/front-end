"use client";

import { Badge } from "@/components/shared/atoms/Badge";
import { NavItem } from "@/components/shared/molecules/NavItem";
import { NavSection } from "@/components/shared/molecules/NavSection";
import { useSidebar } from "@/components/shared/providers/SidebarProvider";
import { categoryHref, userMenu } from "@/config/user/navigation";
import type { Category } from "@/service/category/categoryPort";

type UserSidebarProps = {
  categories: Category[];
};

/**
 * 유저 공통 사이드바 (로고 없음, 헤더 ☰ 로 열고 닫음)
 * 데스크톱: 헤더 아래 왼쪽에 붙어 있다. 모바일: 화면 위에 덮이는 서랍.
 * PARTNER(입점 셀러 센터) 카드는 나중에 추가.
 */
export function UserSidebar({ categories }: UserSidebarProps) {
  const { desktopOpen, mobileOpen, closeMobile } = useSidebar();

  const nav = (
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
        {categories.map((category) => (
          <li key={category.categoryId}>
            <NavItem
              href={categoryHref(category.categoryId)}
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
