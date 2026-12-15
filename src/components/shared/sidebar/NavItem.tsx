"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { Icon, type IconName } from "@/components/shared/ui/Icon";
import { cn } from "@/lib/cn";

type NavItemProps = {
  href: string;
  label: string;
  /** 메뉴(md)는 크게, 카테고리(sm)는 작게 */
  size?: "md" | "sm";
  /** 왼쪽 아이콘 (판매자 메뉴) */
  icon?: IconName;
  /** 오른쪽 끝에 붙는 것 (LIVE·OWNER 배지 등) */
  trailing?: ReactNode;
  /** 주소가 정확히 같을 때만 선택 (대시보드 홈처럼 다른 메뉴의 앞부분인 주소) */
  exact?: boolean;
  /** 선택됐을 때 오른쪽 초록 점 (유저 디자인). 판매자 디자인은 점 없음 */
  activeDot?: boolean;
  onNavigate?: () => void;
  /** 주소만으로 알 수 없을 때(?category= 등) 선택 여부를 직접 정한다 */
  active?: boolean;
};

function isActive(pathname: string, href: string, exact: boolean) {
  if (exact || href === "/") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** 사이드바 한 줄. 선택되면 진초록 바탕 */
export function NavItem({
  href,
  label,
  size = "md",
  icon,
  trailing,
  exact = false,
  activeDot = true,
  onNavigate,
  active: forced,
}: NavItemProps) {
  const pathname = usePathname();
  const active = forced ?? isActive(pathname, href, exact);

  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center justify-between gap-2 rounded-lg px-3.5 break-keep transition-colors",
        size === "md" ? "min-h-10 py-2 text-[15px]" : "min-h-9 py-1.5 text-sm",
        active
          ? "bg-primary font-semibold text-white"
          : "text-neutral-700 hover:bg-white/70 hover:text-primary"
      )}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        {icon && <Icon name={icon} size={19} className="shrink-0" />}
        <span>{label}</span>
      </span>
      {active && activeDot ? (
        <span className="size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
      ) : (
        trailing
      )}
    </Link>
  );
}
