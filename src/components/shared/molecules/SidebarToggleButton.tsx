"use client";

import { Icon } from "@/components/shared/atoms/Icon";
import { useSidebar } from "@/components/shared/providers/SidebarProvider";

/** 헤더 로고 왼쪽 ☰ 버튼. 누르면 아래 사이드바가 열리고 닫힌다. */
export function SidebarToggleButton() {
  const { desktopOpen, mobileOpen, toggle } = useSidebar();

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="메뉴 열기/닫기"
      aria-expanded={desktopOpen || mobileOpen}
      className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line-soft bg-page text-primary transition-colors hover:bg-tertiary"
    >
      <Icon name="menu" size={20} />
    </button>
  );
}
