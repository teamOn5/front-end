import Link from "next/link";

import { getShopSubscribedAction } from "@/actions/shop/storefrontActions";
import { MediaImage } from "@/components/shared/media/MediaImage";
import type { ShopSearchItem } from "@/service/shop/search/shopSearchPort";

import { ShopSubscribeButton } from "./ToggleButtons";

/**
 * 쇼핑몰 검색 결과 카드
 * (LB) 르블랑 LE BLANC / 분야
 * 상품 42개 · 라이브 8회
 * 소개 두 줄
 * [+ 스토어 구독] [스토어 보러가기]
 */
export async function ShopResultCard({ shop }: { shop: ShopSearchItem }) {
  // 검색 결과에는 "내가 구독 중인지" 가 정확하지 않아 구독 API 로 확인한다 (비회원은 false)
  const subscribed = await getShopSubscribedAction(shop.shopUuid);

  return (
    <article className="flex h-full flex-col rounded-2xl border border-line-soft bg-white p-4 shadow-[0_6px_24px_-18px_rgba(19,56,38,0.35)] sm:p-5">
      <div className="flex items-center gap-3">
        {/* 로고가 있으면 로고, 없으면 두 글자 */}
        <span
          className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-full border border-line-soft bg-tertiary/60 font-display text-sm font-bold text-primary"
          aria-hidden="true"
        >
          {shop.logoUrl ? <MediaImage src={shop.logoUrl} alt="" sizes="48px" /> : shop.initials}
        </span>
        <div className="min-w-0">
          <h3 className="flex min-w-0 items-baseline gap-1.5">
            <span className="truncate text-[15px] font-bold text-neutral">{shop.name}</span>
            {shop.englishName ? (
              <span className="truncate font-display text-[10px] font-semibold tracking-[0.06em] text-secondary">
                {shop.englishName}
              </span>
            ) : null}
          </h3>
          <p className="mt-0.5 truncate text-[11px] text-neutral-400">{shop.categories}</p>
        </div>
      </div>

      {shop.productCount !== null ? (
        <p className="mt-4 flex items-center gap-2 text-xs text-neutral-500">
          <span>
            상품 <strong className="font-bold text-neutral">{shop.productCount}개</strong>
          </span>
          {shop.liveCount !== null && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                라이브 <strong className="font-bold text-neutral">{shop.liveCount}회</strong>
              </span>
            </>
          )}
        </p>
      ) : null}
      <p className="mt-2 line-clamp-2 min-h-[2lh] text-[13px] leading-relaxed text-neutral-700">
        {shop.description}
      </p>

      <div className="mt-auto flex gap-2 pt-4">
        <ShopSubscribeButton
          shopUuid={shop.shopUuid}
          shopName={shop.name}
          initialSubscribed={subscribed}
        />
        <Link
          href={`/shops/${shop.shopUuid}`}
          className="inline-flex h-10 flex-1 items-center justify-center rounded-xl border border-line bg-white text-[13px] font-bold text-neutral transition-colors hover:border-secondary-500 hover:text-primary"
        >
          스토어 보러가기
          <span className="sr-only">: {shop.name}</span>
        </Link>
      </div>
    </article>
  );
}
