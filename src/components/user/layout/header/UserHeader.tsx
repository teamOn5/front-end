import { Suspense } from "react";

import { Logo } from "@/components/shared/logo/Logo";
import { SidebarToggleButton } from "@/components/shared/sidebar/SidebarToggleButton";

import { AuthLinks } from "./AuthLinks";
import { CartButton } from "./CartButton";
import { LoginButton } from "./LoginButton";
import { NotificationButton } from "./NotificationButton";
import { ProfileButton } from "./ProfileButton";
import { SearchBar } from "./SearchBar";
import { SearchBarWithQuery } from "./SearchBarWithQuery";
import { UserChip } from "./UserChip";

export type UserHeaderViewer = {
  name: string;
  unreadCount: number;
  cartCount: number;
};

type UserHeaderProps = {
  /** null 이면 로그인 전 */
  viewer: UserHeaderViewer | null;
  /** 로그인 정보를 읽는 중이면 오른쪽을 비워 둔다 (깜빡임 방지) */
  pending?: boolean;
};

/**
 * 유저 공통 헤더
 * [☰][LIVE PICK •]  🔍 검색   [이름 님 USER] 🔔 🛍 👤
 * 로그인 전: 이름 칩·🔔 자리에 로그인 | 회원가입 | 아이디찾기 | 비밀번호찾기
 *
 * 반응형
 * - md 미만(모바일): 검색창이 두 번째 줄로 내려간다. 헤더 높이 = --header-h (UserShell)
 * - lg 미만: 이름 칩은 숨기고, 로그인 링크 4개 대신 "로그인" 버튼 하나
 * - lg 이상: 디자인 그대로
 */
export function UserHeader({ viewer, pending = false }: UserHeaderProps) {
  return (
    <header className="sticky top-0 z-40 h-(--header-h) shrink-0 border-b border-line-soft bg-white">
      <div className="flex h-16 items-center gap-3 px-4 md:h-18 md:gap-6 lg:gap-8 lg:px-6">
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <SidebarToggleButton />
          <Logo />
        </div>

        <div className="hidden min-w-0 flex-1 md:block">
          <Suspense fallback={<SearchBar />}>
            <SearchBarWithQuery />
          </Suspense>
        </div>

        {!pending && (
          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3 lg:gap-4">
            {viewer ? (
              <>
                <div className="hidden lg:block">
                  <UserChip name={viewer.name} />
                </div>
                <NotificationButton unreadCount={viewer.unreadCount} />
              </>
            ) : (
              <>
                <div className="hidden lg:block">
                  <AuthLinks />
                </div>
                <div className="lg:hidden">
                  <LoginButton />
                </div>
              </>
            )}
            <CartButton itemCount={viewer?.cartCount ?? 0} />
            <ProfileButton signedIn={Boolean(viewer)} />
          </div>
        )}
      </div>

      {/* 모바일: 검색창 두 번째 줄 */}
      <div className="px-4 pb-3 md:hidden">
        <Suspense fallback={<SearchBar />}>
          <SearchBarWithQuery />
        </Suspense>
      </div>
    </header>
  );
}
