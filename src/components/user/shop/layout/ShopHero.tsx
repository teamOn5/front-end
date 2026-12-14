import Image from "@/components/shared/media/AppImage";

import { MediaImage } from "@/components/shared/media/MediaImage";
import { Icon } from "@/components/shared/ui/Icon";
import { formatCount, formatManCount } from "@/lib/count";
import type { StorefrontShop } from "@/service/shop/storefront/storefrontPort";

import { ShopHeroActions } from "./ShopHeroActions";
import { ShopTabs } from "./ShopTabs";

type ShopHeroProps = {
  shop: StorefrontShop;
  loggedIn: boolean;
  subscribed: boolean;
};

/** 로고가 없을 때 보이는 글자 로고 (MONO ARCHIVE → MA) */
function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return name.trim().slice(0, 2).toUpperCase();
}

/**
 * 스토어 상단 (모든 탭 공통)
 * ┌ 배너 사진 ● OFFICIAL BOUTIQUE STORE ─────────────┐
 * │ ┌ [MA] MONO ARCHIVE ✓            [버튼들] ┐        │
 * └─│ 소개 · 구독자 · 등록 상품 · ★          │────────┘
 *   │ 홈 라이브 전체 상품 숏폼 공지사항 스토어 정보 │
 */
export function ShopHero({ shop, loggedIn, subscribed }: ShopHeroProps) {
  return (
    <section aria-labelledby="shop-name" className="relative">
      <div className="relative h-40 overflow-hidden rounded-2xl bg-tertiary sm:h-56 lg:h-64 lg:rounded-3xl">
        <MediaImage
          src={shop.bannerUrl}
          alt={`${shop.shopName} 스토어 배너`}
          sizes="(min-width: 1400px) 1400px, 100vw"
          priority
        />
        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 font-display text-[9px] font-bold tracking-[0.12em] text-neutral shadow-sm sm:top-5 sm:left-5 sm:text-[10px]">
          <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
          OFFICIAL BOUTIQUE STORE
        </span>
      </div>

      <div className="relative mx-2 -mt-10 rounded-2xl border border-line-soft bg-white px-4 pt-4 shadow-[0_12px_32px_-16px_rgba(19,56,38,0.25)] sm:mx-4 sm:-mt-14 sm:px-6 sm:pt-5 lg:mx-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <div className="relative shrink-0">
              <div className="relative flex size-14 items-center justify-center overflow-hidden rounded-xl bg-primary font-display text-lg font-bold text-white sm:size-18 sm:text-xl">
                {shop.logoUrl ? (
                  <Image src={shop.logoUrl} alt="" fill sizes="72px" className="object-cover" />
                ) : (
                  initials(shop.shopName)
                )}
              </div>
              <span className="absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full border-2 border-white bg-secondary text-white">
                <Icon name="check" size={10} />
              </span>
            </div>
            <div className="min-w-0">
              <h1
                id="shop-name"
                className="flex items-center gap-1.5 font-display text-lg font-bold tracking-tight text-neutral sm:text-2xl"
              >
                <span className="truncate">{shop.shopName}</span>
                <span className="shrink-0 text-secondary" aria-label="공식 인증 스토어">
                  <Icon name="badgeCheck" size={18} />
                </span>
              </h1>
              {shop.shopDescription && (
                <p className="mt-0.5 line-clamp-2 text-xs text-neutral-500 sm:text-[13px]">
                  {shop.shopDescription}
                </p>
              )}
              <dl className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-neutral-500">
                <div className="flex gap-1">
                  <dt>구독자</dt>
                  <dd className="font-mono font-semibold text-neutral">
                    {shop.subscriberCount === null
                      ? "로그인 후 확인"
                      : formatManCount(shop.subscriberCount)}
                  </dd>
                </div>
                <span aria-hidden="true">·</span>
                <div className="flex gap-1">
                  <dt>등록 상품</dt>
                  <dd className="font-mono font-semibold text-neutral">
                    {formatCount(shop.productCount)}
                  </dd>
                </div>
                {shop.rating !== null && (
                  <>
                    <span aria-hidden="true">·</span>
                    <div className="flex items-center gap-1">
                      <dt className="text-amber-500">
                        ★<span className="sr-only">별점</span>
                      </dt>
                      <dd className="font-mono font-semibold text-neutral">
                        {shop.rating.toFixed(1)}
                      </dd>
                    </div>
                  </>
                )}
              </dl>
            </div>
          </div>
          <ShopHeroActions
            shopUuid={shop.shopUuid}
            shopName={shop.shopName}
            loggedIn={loggedIn}
            subscribed={subscribed}
          />
        </div>

        <div className="mt-2 border-t border-line-soft">
          <ShopTabs shopUuid={shop.shopUuid} />
        </div>
      </div>

      {shop.shopStatus === "INACTIVE" && (
        <p className="mx-2 mt-3 rounded-xl border border-line bg-surface px-4 py-2.5 text-xs text-neutral-700 sm:mx-4 lg:mx-6">
          현재 휴업 중인 스토어예요. 상품 구매와 라이브가 잠시 중단될 수 있어요.
        </p>
      )}
    </section>
  );
}

/** 상단 카드를 읽는 동안 */
export function ShopHeroSkeleton() {
  return (
    <div className="animate-pulse" aria-hidden="true">
      <div className="h-40 rounded-2xl bg-surface sm:h-56 lg:h-64 lg:rounded-3xl" />
      <div className="mx-2 -mt-10 h-36 rounded-2xl border border-line-soft bg-white sm:mx-4 sm:-mt-14 lg:mx-6" />
    </div>
  );
}
