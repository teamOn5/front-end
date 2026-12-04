"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

type NavItemProps = {
  href: string;
  label: string;
  /** 메뉴(md)는 크게, 카테고리(sm)는 작게 */
  size?: "md" | "sm";
  /** 오른쪽 끝에 붙는 것 (LIVE 배지 등) */
  trailing?: ReactNode;
  onNavigate?: () => void;
};

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** 사이드바 한 줄. 선택되면 진초록 바탕 + 오른쪽 초록 점 */
export function NavItem({ href, label, size = "md", trailing, onNavigate }: NavItemProps) {
  const pathname = usePathname();
  const active = isActive(pathname, href);

  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center justify-between rounded-lg px-3.5 transition-colors",
        size === "md" ? "h-10 text-[15px]" : "h-9 text-sm",
        active
          ? "bg-primary font-semibold text-white"
          : "text-neutral-700 hover:bg-white/70 hover:text-primary"
      )}
    >
      <span>{label}</span>
      {active ? <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" /> : trailing}
    </Link>
  );
}
