import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { LoginGate } from "@/components/shared/feedback/LoginGate";
import { ShopHero, ShopHeroSkeleton } from "@/components/user/shop/layout/ShopHero";
import { loadStorefrontShop, loadStorefrontViewer } from "@/lib/shop/storefrontLoader";

/**
 * 사용자 스토어(쇼핑몰) 화면 공통 틀 — 검색 결과 쇼핑몰 카드가 /shops/{shopUuid} 로 온다.
 * 상단 카드(배너 · 로고 · 구독 버튼 · 탭)는 모든 탭에서 같고, 아래에 탭 화면이 들어간다.
 * 구독 여부가 사람마다 달라서 <Suspense> 안에서 요청마다 읽는다.
 */
export default function ShopLayout({ children, params }: LayoutProps<"/shops/[shopUuid]">) {
  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
      <Suspense fallback={<ShopHeroSkeleton />}>
        <ShopHeroData params={params} />
      </Suspense>
      <div className="mt-8 lg:mt-10">{children}</div>
    </div>
  );
}

async function ShopHeroData({ params }: Pick<LayoutProps<"/shops/[shopUuid]">, "params">) {
  const { shopUuid } = await params;
  // 구독 여부·가짜 데이터의 지금 시각이 요청마다 달라서 요청 때 그린다
  await connection();
  const [shop, viewer] = await Promise.all([
    loadStorefrontShop(shopUuid),
    loadStorefrontViewer(shopUuid),
  ]);
  // 게이트웨이는 쇼핑몰 조회를 로그인한 사람에게만 연다 (백엔드 정책) → 비회원이면 안내 창
  if (shop.status === 401) {
    return (
      <>
        <ShopHeroSkeleton />
        <LoginGate feature="쇼핑몰 둘러보기" callbackPath={`/shops/${shopUuid}`} />
      </>
    );
  }
  // 승인 대기·정지 쇼핑몰은 백엔드가 "없는 쇼핑몰"(404)로 응답한다
  if (shop.status === 404) notFound();
  if (!shop.data) {
    return (
      <p className="rounded-2xl border border-dashed border-line bg-white/60 px-4 py-16 text-center text-sm text-neutral-500">
        {shop.message || "스토어 정보를 불러오지 못했어요."}
      </p>
    );
  }
  return (
    <ShopHero shop={shop.data} loggedIn={viewer.viewer !== null} subscribed={viewer.subscribed} />
  );
}
