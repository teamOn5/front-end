import { SellerNotificationButton } from "@/components/seller/layout/header/SellerNotificationButton";
import { SellerProfileMenu } from "@/components/seller/layout/header/SellerProfileMenu";
import { Logo } from "@/components/shared/logo/Logo";
import { sellerLinks } from "@/config/seller/navigation";
import type { MyShop } from "@/service/shop/shopPort";

type StudioHubHeaderProps = {
  /** 읽는 중이면 null (오른쪽을 비워 둔다) */
  viewer: { name: string; unreadCount: number; shops: MyShop[] } | null;
};

/**
 * 쇼핑몰 고르기 전 화면 헤더: 로고 + SELLER STUDIO / 알림 + 프로필 메뉴
 * 프로필을 누르면 내 쇼핑몰 관리, 화살표를 누르면 내 쇼핑몰 목록
 */
export function StudioHubHeader({ viewer }: StudioHubHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-line-soft bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-3 px-4 sm:px-6 md:h-18 lg:px-10">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Logo href={sellerLinks.studioHome} />
          <span className="hidden rounded-full bg-tertiary px-2.5 py-1 text-[10px] leading-none font-bold tracking-[0.08em] text-primary min-[400px]:inline sm:text-[11px]">
            SELLER STUDIO
          </span>
        </div>

        {viewer ? (
          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
            <SellerNotificationButton
              href={sellerLinks.notifications}
              unreadCount={viewer.unreadCount}
            />
            <SellerProfileMenu name={viewer.name} shops={viewer.shops} variant="chip" />
          </div>
        ) : null}
      </div>
    </header>
  );
}
