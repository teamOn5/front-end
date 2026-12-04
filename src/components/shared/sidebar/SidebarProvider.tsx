"use client";

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

/** 데스크톱(lg 이상)과 모바일 기준 너비. Tailwind lg 와 같다. */
const DESKTOP_QUERY = "(min-width: 1024px)";

type SidebarState = {
  /** 데스크톱: 기본 열림 */
  desktopOpen: boolean;
  /** 모바일: 기본 닫힘 (서랍처럼 위에 덮인다) */
  mobileOpen: boolean;
  toggle: () => void;
  closeMobile: () => void;
};

const SidebarContext = createContext<SidebarState | null>(null);

/** ☰ 버튼과 사이드바가 같이 쓰는 열림/닫힘 상태 (유저·판매자·관리자 공용) */
export function SidebarProvider({ children }: { children: ReactNode }) {
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggle = useCallback(() => {
    if (window.matchMedia(DESKTOP_QUERY).matches) {
      setDesktopOpen((open) => !open);
    } else {
      setMobileOpen((open) => !open);
    }
  }, []);

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  // 모바일 서랍이 열려 있는 동안: 뒤 화면 스크롤 잠금, ESC 로 닫기
  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  // 화면이 데스크톱 너비로 넓어지면 모바일 서랍은 닫는다
  useEffect(() => {
    const media = window.matchMedia(DESKTOP_QUERY);
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileOpen(false);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const value = useMemo(
    () => ({ desktopOpen, mobileOpen, toggle, closeMobile }),
    [desktopOpen, mobileOpen, toggle, closeMobile]
  );

  return <SidebarContext value={value}>{children}</SidebarContext>;
}

export function useSidebar() {
  const context = use(SidebarContext);
  if (!context) throw new Error("useSidebar 는 SidebarProvider 안에서만 쓸 수 있습니다.");
  return context;
}
