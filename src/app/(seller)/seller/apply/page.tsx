import Link from "next/link";
import { Suspense } from "react";

import { InviteCodeJoin } from "@/components/seller/apply/InviteCodeJoin";
import { ShopApplyForm } from "@/components/seller/apply/ShopApplyForm";
import { StudioHubShell } from "@/components/seller/hub/StudioHubShell";
import { Icon } from "@/components/shared/ui/Icon";
import { sellerLinks } from "@/config/seller/navigation";
import { getStudioHubContext } from "@/lib/seller/studioHubContext";
import { shopApplyService } from "@/service/shop/apply";
import { SHOP_LIMITS } from "@/service/shop/shopPort";

export const metadata = { title: "새 쇼핑몰 생성하기 | LIVE PICK" };

/** /seller/apply — 새 쇼핑몰 개설 신청 + 초대코드로 직원 참여 */
export default function ShopApplyPage() {
  return (
    <StudioHubShell>
      <div className="mx-auto w-full max-w-[1100px] px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
        <nav aria-label="현재 위치" className="text-[11px] text-neutral-500">
          <ol className="flex items-center gap-1.5">
            <li>
              <Link href={sellerLinks.studioHome} className="hover:text-primary">
                내 쇼핑몰 관리
              </Link>
            </li>
            <li aria-hidden="true">
              <Icon name="chevronRight" size={12} />
            </li>
            <li aria-current="page" className="text-neutral-700">
              새 쇼핑몰 개설 신청
            </li>
          </ol>
        </nav>
        <h1 className="mt-3 text-3xl font-bold tracking-[-0.02em] text-primary sm:text-4xl">
          새 쇼핑몰 생성하기
        </h1>
        <p className="mt-3 text-sm text-neutral-700">
          shop DB 및 사업자 정보를 입력하여 새로운 쇼핑몰을 개설하거나, 초대코드로 기존 쇼핑몰에
          직원으로 참여하세요.
        </p>

        <Suspense
          fallback={<div className="mt-8 h-[60vh] animate-pulse rounded-2xl bg-white/60" />}
        >
          <ApplyContent />
        </Suspense>
      </div>
    </StudioHubShell>
  );
}

async function ApplyContent() {
  // 로그인 확인(요청 시점 렌더링)을 먼저 하고 나서 카테고리를 읽는다
  const { shops } = await getStudioHubContext();
  const categories = await shopApplyService().getCategoryOptions();
  const ownerSlots =
    SHOP_LIMITS.maxOwnedShops - shops.filter((shop) => shop.role === "OWNER").length;
  const staffSlots =
    SHOP_LIMITS.maxStaffShops - shops.filter((shop) => shop.role === "STAFF").length;

  return (
    <div className="mt-8 space-y-6 sm:space-y-8">
      <InviteCodeJoin staffSlots={staffSlots} />
      <ShopApplyForm categories={categories.data ?? []} ownerSlots={ownerSlots} />
    </div>
  );
}
