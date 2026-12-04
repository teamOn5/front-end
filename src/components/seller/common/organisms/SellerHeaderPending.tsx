import { Logo } from "@/components/shared/atoms/Logo";
import { SidebarToggleButton } from "@/components/shared/molecules/SidebarToggleButton";

/** 쇼핑몰 정보를 읽는 동안 보이는 헤더 뼈대 (같은 높이로 자리만 잡는다) */
export function SellerHeaderPending() {
  return (
    <header className="sticky top-0 z-40 h-(--header-h) shrink-0 border-b border-line-soft bg-page">
      <div className="flex h-16 items-center gap-3 px-4 md:h-18 lg:px-6">
        <SidebarToggleButton />
        <Logo />
      </div>
    </header>
  );
}
