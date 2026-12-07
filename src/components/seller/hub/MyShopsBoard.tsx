import Link from "next/link";

import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { Icon } from "@/components/shared/ui/Icon";
import { sellerLinks } from "@/config/seller/navigation";
import { getStudioHubContext } from "@/lib/seller/studioHubContext";
import { SHOP_LIMITS } from "@/service/shop/shopPort";

import { AddShopCard } from "./AddShopCard";
import { MyShopCard } from "./MyShopCard";

/** 새 쇼핑몰 신청 화면 (초대코드 입력도 이 화면 맨 위) */
const APPLY_HREF = sellerLinks.apply;
const INVITE_HREF = `${sellerLinks.apply}#invite`;

/**
 * 내 쇼핑몰 관리 본문 (<Suspense> 안에서만 쓴다)
 * - 내가 운영하는 쇼핑몰 (OWNER n / 3개). 새 쇼핑몰은 위쪽 [쇼핑몰 추가] 버튼 하나로만 간다
 * - 직원으로 참여 중인 쇼핑몰 (EMPLOYEE n / 3개) + 남은 슬롯이 있으면 "초대코드로 참여하기"
 */
export async function MyShopsBoard() {
  const { shops } = await getStudioHubContext();
  const owned = shops.filter((shop) => shop.role === "OWNER");
  const staffed = shops.filter((shop) => shop.role === "STAFF");
  const staffSlots = SHOP_LIMITS.maxStaffShops - staffed.length;

  return (
    <>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-medium tracking-[-0.02em] text-neutral sm:text-[40px]">
            내 쇼핑몰 관리
          </h1>
          <p className="mt-2 text-sm text-neutral-700 sm:text-base">
            운영 중이거나 직원으로 참여 중인 쇼핑몰을 선택하여 스튜디오로 이동하세요.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <p className="inline-flex items-center gap-2 rounded-lg border border-line-soft bg-surface px-3.5 py-2 text-xs text-neutral-700">
            <DashboardIcon name="info" size={15} className="text-secondary" />
            오너 최대 {SHOP_LIMITS.maxOwnedShops}개 · 직원 최대 {SHOP_LIMITS.maxStaffShops}개 ·
            쇼핑몰당 최대 {SHOP_LIMITS.maxMembers}명
          </p>
          <Link
            href={APPLY_HREF}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary-deep px-5 text-sm font-medium text-white transition-colors hover:bg-primary"
          >
            <Icon name="plus" size={18} />
            쇼핑몰 추가
          </Link>
        </div>
      </div>

      <ShopSection
        title="내가 운영하는 쇼핑몰"
        titleId="my-owned-shops"
        badge={`OWNER ${owned.length} / ${SHOP_LIMITS.maxOwnedShops}개`}
      >
        {owned.map((shop) => (
          <li key={shop.shopUuid}>
            <MyShopCard shop={shop} />
          </li>
        ))}
        {owned.length === 0 ? (
          <li className="rounded-2xl border border-dashed border-line px-5 py-8 text-center text-sm text-neutral-500 sm:col-span-2 lg:col-span-3">
            운영 중인 쇼핑몰이 없어요. 위의 쇼핑몰 추가 버튼으로 새 쇼핑몰을 만들 수 있어요.
          </li>
        ) : null}
      </ShopSection>

      <ShopSection
        title="직원으로 참여 중인 쇼핑몰"
        titleId="my-staff-shops"
        badge={`EMPLOYEE ${staffed.length} / ${SHOP_LIMITS.maxStaffShops}개`}
      >
        {staffed.map((shop) => (
          <li key={shop.shopUuid}>
            <MyShopCard shop={shop} />
          </li>
        ))}
        {staffSlots > 0 && staffed.length === 0 ? (
          <li>
            <AddShopCard
              href={INVITE_HREF}
              title="초대코드로 참여하기"
              description={`남은 직원 슬롯 ${staffSlots}개 사용 가능`}
            />
          </li>
        ) : null}
      </ShopSection>
    </>
  );
}

function ShopSection({
  title,
  titleId,
  badge,
  children,
}: {
  title: string;
  titleId: string;
  badge: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={titleId} className="mt-10 sm:mt-12">
      <h2
        id={titleId}
        className="flex flex-wrap items-center gap-2.5 text-xl text-neutral sm:text-2xl"
      >
        {title}
        <span className="rounded-md bg-surface px-2 py-1 font-mono text-xs font-bold text-neutral-700">
          {badge}
        </span>
      </h2>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">{children}</ul>
    </section>
  );
}
