"use client";

import { AdminIcon } from "@/components/admin/common/AdminIcon";
import { NavItem } from "@/components/shared/sidebar/NavItem";
import { NavSection } from "@/components/shared/sidebar/NavSection";
import { useSidebar } from "@/components/shared/sidebar/SidebarProvider";
import { adminMenu } from "@/config/admin/navigation";
import type { AdminConsole } from "@/service/admin/console/adminConsolePort";

/**
 * 관리자 공통 사이드바
 * ● CLOUD ACTIVE NODE #04 → OPERATIONAL UNITS 메뉴 → (아래) Master Admin / Super Root Role ⚙
 * 데스크톱: 헤더 아래 왼쪽에 붙어 있다. 모바일: 헤더 ☰ 로 여는 서랍.
 */
export function AdminSidebar({ console: data }: { console: AdminConsole | null }) {
  const { desktopOpen, mobileOpen, closeMobile } = useSidebar();

  const content = (
    <div className="flex min-h-full flex-col gap-6">
      {data?.nodeLabel && (
        <p className="flex items-center gap-2 rounded-lg border border-secondary/25 bg-tertiary/60 px-3.5 py-2.5 text-xs font-bold tracking-tight text-primary">
          <span className="size-2 shrink-0 rounded-full bg-accent" aria-hidden="true" />
          {data.nodeLabel}
        </p>
      )}

      <nav aria-label="관리자 메뉴" className="flex flex-1 flex-col">
        <NavSection title="OPERATIONAL UNITS">
          {adminMenu.map((item) => (
            <li key={item.href}>
              <NavItem
                href={item.href}
                label={item.label}
                icon={item.icon}
                exact={item.href === "/admin"}
                activeDot={false}
                onNavigate={closeMobile}
                trailing={
                  item.pendingBadge && data && data.pendingReviewCount > 0 ? (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1.5 text-[10px] font-bold text-white">
                      {data.pendingReviewCount}
                    </span>
                  ) : undefined
                }
              />
            </li>
          ))}
        </NavSection>
      </nav>

      {data && (
        <div className="flex items-center gap-3 border-t border-line pt-4">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-primary ring-1 ring-line">
            <AdminIcon name="shieldCheck" size={18} />
          </span>
          <span className="flex min-w-0 flex-1 flex-col leading-tight">
            <span className="text-[13px] font-semibold text-neutral">
              {data.operator.displayName}
            </span>
            <span className="text-[11px] text-neutral-500">{data.operator.roleLabel}</span>
          </span>
          <button
            type="button"
            aria-label="관리자 설정 (준비 중)"
            title="관리자 설정 (준비 중)"
            disabled
            className="flex size-8 items-center justify-center rounded-md text-neutral-500 disabled:cursor-not-allowed"
          >
            <AdminIcon name="settings" size={17} />
          </button>
        </div>
      )}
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
