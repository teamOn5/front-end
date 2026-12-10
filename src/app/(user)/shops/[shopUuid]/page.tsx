import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { ShopSectionHeading } from "@/components/user/shop/common/ShopSectionHeading";
import { BestCollection } from "@/components/user/shop/home/BestCollection";
import { MembershipBanner } from "@/components/user/shop/home/MembershipBanner";
import { ShopCouponSection } from "@/components/user/shop/home/ShopCouponSection";
import { ShopHomeBottom } from "@/components/user/shop/home/ShopHomeBottom";
import { ShopShortsRow } from "@/components/user/shop/home/ShopShortsRow";
import { UpcomingLiveCard } from "@/components/user/shop/home/UpcomingLiveCard";
import { Icon } from "@/components/shared/ui/Icon";
import { ShopTabSkeleton } from "@/components/user/shop/common/ShopTabSkeleton";
import { shopHref } from "@/lib/shop/shopRoutes";
import { loadStorefrontShop, loadStorefrontViewer } from "@/lib/shop/storefrontLoader";
import { shopCouponService } from "@/service/coupon/shop";
import { shopLiveService } from "@/service/live/shop";
import { shopProductService } from "@/service/product/shop";
import { storefrontService } from "@/service/shop/storefront";
import { shopShortService } from "@/service/shortform/shop";

export const metadata: Metadata = { title: "스토어 | LIVE PICK" };

/**
 * 스토어 홈 (/shops/{shopUuid})
 * 안내(구독 전·후가 다름) → 진행 예정 라이브 → 쿠폰 → 베스트 컬렉션 → 인기 숏폼 → 공지 + 고객센터
 * 구독 전·후 차이: 안내 띠, 라이브 카드 모양, 쿠폰 제목·구독자 전용 쿠폰, 베스트 분류 버튼
 * 비회원: 구독 전 모양 + 구독·쿠폰·알림 버튼은 모두 로그인 화면으로
 */
export default function ShopHomePage({ params }: PageProps<"/shops/[shopUuid]">) {
  return (
    <Suspense fallback={<ShopTabSkeleton />}>
      <ShopHomeContent params={params} />
    </Suspense>
  );
}

async function ShopHomeContent({ params }: Pick<PageProps<"/shops/[shopUuid]">, "params">) {
  const { shopUuid } = await params;
  // 구독 여부·가짜 데이터의 지금 시각이 요청마다 달라서 요청 때 그린다
  await connection();
  const [shop, state] = await Promise.all([
    loadStorefrontShop(shopUuid),
    loadStorefrontViewer(shopUuid),
  ]);
  // 없는 쇼핑몰·오류는 레이아웃이 알려 준다
  if (!shop.data) return null;

  const [lives, coupons, products, shorts, notices, info] = await Promise.all([
    shopLiveService().getUpcomingLives(shopUuid),
    shopCouponService().getCoupons(state.viewer, shopUuid),
    shopProductService().getProducts(shopUuid),
    shopShortService().getPopularShorts(shopUuid),
    storefrontService().getNotices(shopUuid, 0, 3),
    storefrontService().getInfo(shopUuid),
  ]);

  const loggedIn = state.viewer !== null;
  const nextLive = lives.data?.[0] ?? null;

  return (
    <div className="flex flex-col gap-12 md:gap-16">
      <MembershipBanner
        shopUuid={shopUuid}
        shopName={shop.data.shopName}
        loggedIn={loggedIn}
        subscribed={state.subscribed}
        viewerName={state.name}
      />

      <section aria-labelledby="shop-live-title">
        <ShopSectionHeading
          icon={<span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />}
          eyebrow={state.subscribed ? "BROADCASTING PREVIEW · SCHEDULED" : "BROADCAST PREMIERE"}
          title="진행 예정 라이브"
          titleId="shop-live-title"
          more={{ href: shopHref(shopUuid, "lives"), label: "라이브 전체 일정" }}
        />
        {nextLive ? (
          <UpcomingLiveCard live={nextLive} loggedIn={loggedIn} subscribed={state.subscribed} />
        ) : (
          <p className="rounded-2xl border border-dashed border-line bg-white/60 px-4 py-12 text-center text-xs text-neutral-500">
            예정된 라이브가 없어요.
          </p>
        )}
      </section>

      <ShopCouponSection
        // 구독 상태가 바뀌면 쿠폰 받기 가능 여부도 다시 계산한다
        key={String(state.subscribed)}
        shopUuid={shopUuid}
        coupons={coupons.data ?? []}
        failed={!coupons.data}
        loggedIn={loggedIn}
        subscribed={state.subscribed}
      />

      <BestCollection
        shopUuid={shopUuid}
        products={products.data ?? []}
        subscribed={state.subscribed}
      />

      <section aria-labelledby="shop-shorts-title">
        <ShopSectionHeading
          icon={<Icon name="playCircle" size={12} />}
          eyebrow={state.subscribed ? "EDITORIAL SHORTFILM" : "STYLING CLIPS"}
          title="실시간 인기 숏폼"
          titleId="shop-shorts-title"
          more={{ href: shopHref(shopUuid, "shorts"), label: "숏폼 전체보기" }}
        />
        <ShopShortsRow shorts={shorts.data ?? []} />
      </section>

      {info.data && (
        <ShopHomeBottom shop={shop.data} info={info.data} notices={notices.data?.content ?? []} />
      )}
    </div>
  );
}
