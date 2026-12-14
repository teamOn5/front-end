import Link from "next/link";

import { AdminIcon } from "@/components/admin/common/AdminIcon";
import { AccountMenu } from "@/components/shared/account/AccountMenu";
import { Logo } from "@/components/shared/logo/Logo";
import { SidebarToggleButton } from "@/components/shared/sidebar/SidebarToggleButton";
import { adminLinks } from "@/config/admin/navigation";
import type { AdminConsole } from "@/service/admin/console/adminConsolePort";

import { AdminLogoutButton } from "./AdminLogoutButton";
import { AdminSearchBar } from "./AdminSearchBar";
import { AdminStatusPill } from "./AdminStatusPill";

/**
 * 관리자 공통 헤더
 * [LIVE PICK •][PROD] | SUPER ADMIN CONSOLE  (● STATUS: NORMAL | CPU / MEM)  🔍 통합 검색   🔔3 (총괄운영본부 super_root) ⇥
 *
 * 반응형
 * - lg 미만: 로고 왼쪽 ☰ (사이드바 서랍), "SUPER ADMIN CONSOLE" 숨김
 * - xl 미만: 상태 알약 숨김 (대시보드 홈에서 서버 상태를 볼 수 있다)
 * - md 미만: 검색창이 두 번째 줄로 (헤더 높이 = --header-h, AdminShell)
 * - sm 미만: 프로필 글자 숨김
 */
export function AdminHeader({ console: data }: { console: AdminConsole | null }) {
  return (
    <header className="sticky top-0 z-40 h-(--header-h) shrink-0 border-b border-line-soft bg-white">
      <div className="flex h-16 items-center gap-3 px-3 sm:px-4 md:h-18 md:gap-5 lg:px-6">
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="lg:hidden">
            <SidebarToggleButton />
          </div>
          <Logo href={adminLinks.home} />
          <span className="hidden rounded-sm bg-primary px-1.5 py-0.5 text-[11px] leading-4 font-bold tracking-wide text-white sm:inline">
            PROD
          </span>
          <span className="hidden h-5 w-px bg-line lg:block" aria-hidden="true" />
          <span className="hidden text-[13px] font-bold tracking-[0.04em] text-neutral-700 lg:block">
            SUPER ADMIN CONSOLE
          </span>
        </div>

        {data?.status && (
          <div className="hidden xl:block">
            <AdminStatusPill console={data} />
          </div>
        )}

        <div className="hidden min-w-0 flex-1 md:block">
          <AdminSearchBar />
        </div>

        {data && (
          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
            {data.unreadAlerts !== null && (
              <Link
                href={adminLinks.home}
                aria-label={`운영 알림 ${data.unreadAlerts}건`}
                className="relative flex size-10 items-center justify-center rounded-full text-neutral-700 transition-colors hover:bg-page hover:text-primary"
              >
                <AdminIcon name="bell" size={20} />
                {data.unreadAlerts > 0 && (
                  <span className="absolute top-0.5 right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[10px] leading-none font-bold text-white ring-2 ring-white">
                    {data.unreadAlerts}
                  </span>
                )}
              </Link>
            )}
            <span className="hidden h-6 w-px bg-line sm:block" aria-hidden="true" />
            <AccountMenu
              callbackUrl="/admin/login"
              triggerClassName="flex items-center gap-2 rounded-full border border-line-soft bg-page py-1 pr-1 pl-1 text-left sm:pr-4"
              trigger={
                <>
                  <span className="flex size-8 items-center justify-center rounded-full bg-primary text-white">
                    <AdminIcon name="user" size={16} />
                  </span>
                  <span className="hidden flex-col leading-tight sm:flex">
                    <span className="text-[13px] font-semibold text-neutral">
                      {data.operator.department}
                    </span>
                    <span className="font-mono text-[10px] text-neutral-500">
                      {data.operator.loginId}
                    </span>
                  </span>
                </>
              }
            />
            <AdminLogoutButton />
          </div>
        )}
      </div>

      {/* 모바일: 검색창 두 번째 줄 */}
      <div className="px-4 pb-3 md:hidden">
        <AdminSearchBar />
      </div>
    </header>
  );
}
