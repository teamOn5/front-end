import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { ShopTabSkeleton } from "@/components/user/shop/common/ShopTabSkeleton";
import {
  AboutSection,
  ContactAndBusiness,
  PolicyCards,
} from "@/components/user/shop/info/StoreInfoSections";
import { loadStorefrontShop } from "@/lib/shop/storefrontLoader";
import { storefrontService } from "@/service/shop/storefront";

export const metadata: Metadata = { title: "스토어 정보 | LIVE PICK" };

/**
 * 스토어 정보 (/shops/{shopUuid}/info)
 * 판매자가 스튜디오 "스토어 정보 수정"에서 바꾼 값이 그대로 보인다.
 * - 소개·고객센터: shop-service SHOP-02 (← 판매자 SHOP-03·SHOP-11)
 * - 사업자 정보: (프론트 먼저) 사용자용 business-info (← 판매자 SHOP-05·06)
 * - 배송·반품·운영 시간: 판매자 설정 extras (백엔드 API 생기기 전 임시 저장소)
 */
export default function ShopInfoPage({ params }: PageProps<"/shops/[shopUuid]/info">) {
  return (
    <Suspense fallback={<ShopTabSkeleton />}>
      <ShopInfoContent params={params} />
    </Suspense>
  );
}

async function ShopInfoContent({ params }: Pick<PageProps<"/shops/[shopUuid]/info">, "params">) {
  const { shopUuid } = await params;
  // 판매자가 바꾼 값이 바로 보이도록 요청 때 그린다
  await connection();
  const [shop, info] = await Promise.all([
    loadStorefrontShop(shopUuid),
    storefrontService().getInfo(shopUuid),
  ]);
  if (!shop.data) return null;
  if (!info.data) {
    return (
      <p className="rounded-2xl border border-dashed border-line bg-white/60 px-4 py-16 text-center text-sm text-neutral-500">
        {info.message || "스토어 정보를 불러오지 못했어요."}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <AboutSection shop={shop.data} />
      <PolicyCards info={info.data} />
      <ContactAndBusiness shop={shop.data} info={info.data} />
    </div>
  );
}
