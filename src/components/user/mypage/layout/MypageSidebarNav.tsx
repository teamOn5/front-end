"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

import { MypageIcon, type MypageIconName } from "@/components/user/mypage/common/MypageIcon";
import {
  mypageMenu,
  mypageRoutes,
  mypageWorkspaceMenu,
  type MypageMenuItem,
} from "@/config/user/mypageNavigation";
import { cn } from "@/lib/cn";

function isActive(pathname: string, item: MypageMenuItem) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

const rowClass =
  "flex min-h-10 w-full items-center gap-3 rounded-lg px-3.5 py-2 text-[15px] break-keep transition-colors";

function MypageNavLink({
  item,
  pathname,
  onNavigate,
}: {
  item: MypageMenuItem;
  pathname: string;
  onNavigate?: () => void;
}) {
  const active = isActive(pathname, item);
  return (
    <li>
      <Link
        href={item.href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={cn(
          rowClass,
          active
            ? "bg-primary font-semibold text-white"
            : "text-neutral-700 hover:bg-white/70 hover:text-primary"
        )}
      >
        <MypageIcon name={item.icon} size={19} className="shrink-0" />
        <span>{item.label}</span>
      </Link>
    </li>
  );
}

function BottomRow({ icon, label }: { icon: MypageIconName; label: string }) {
  return (
    <>
      <MypageIcon name={icon} size={19} className="shrink-0" />
      <span>{label}</span>
    </>
  );
}

/**
 * 마이페이지 전용 사이드바 메뉴 (디자인: MY WORKSPACE)
 * MY WORKSPACE(홈·라이브·숏폼·상품) → 마이페이지 묶음 → 아래쪽 고객센터·로그아웃
 */
export function MypageSidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="마이페이지 메뉴" className="flex min-h-full flex-col gap-6">
      <section aria-label="MY WORKSPACE">
        <h2 className="mb-4 px-3 text-[11px] font-semibold tracking-[0.12em] text-neutral-700">
          MY WORKSPACE
        </h2>
        <ul className="flex flex-col gap-1">
          {mypageWorkspaceMenu.map((item) => (
            <MypageNavLink
              key={item.href}
              item={item}
              pathname={pathname}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      </section>

      <section aria-label="마이페이지">
        <h2 className="mb-2 px-3 text-[11px] font-medium text-neutral-500">마이페이지</h2>
        <ul className="flex flex-col gap-1">
          {mypageMenu.map((item) => (
            <MypageNavLink
              key={item.href}
              item={item}
              pathname={pathname}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      </section>

      <ul className="mt-auto flex flex-col gap-1 pt-10">
        <li>
          <Link
            href={mypageRoutes.inquiries}
            onClick={onNavigate}
            className={cn(rowClass, "text-neutral-700 hover:bg-white/70 hover:text-primary")}
          >
            <BottomRow icon="headset" label="고객센터" />
          </Link>
        </li>
        <li>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className={cn(rowClass, "text-neutral-700 hover:bg-white/70 hover:text-primary")}
          >
            <BottomRow icon="logout" label="로그아웃" />
          </button>
        </li>
      </ul>
    </nav>
  );
}
