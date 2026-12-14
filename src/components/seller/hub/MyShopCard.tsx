import Link from "next/link";

import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { MediaImage } from "@/components/shared/media/MediaImage";
import { Icon } from "@/components/shared/ui/Icon";
import { studioHref } from "@/config/seller/navigation";
import { cn } from "@/lib/cn";
import { canEnterStudio, type MyShop, SHOP_LIMITS } from "@/service/shop/shopPort";

import { dotDate, SHOP_STATUS_BADGE, shopUrlLabel } from "./shopStatusLabel";

/**
 * 내 쇼핑몰 카드
 * - 오너: 구성원 n / 5명 + [오너 대시보드 이동] (연한 버튼)
 * - 직원: 권한 · 참여일 + [직원 대시보드 이동] (진한 버튼)
 * - 운영 정지: 버튼 대신 "스튜디오 이용 불가" 안내 (휴업·심사 대기는 들어갈 수 있다)
 */
export function MyShopCard({ shop }: { shop: MyShop }) {
  const owner = shop.role === "OWNER";
  const status = SHOP_STATUS_BADGE[shop.shopStatus];

  return (
    <article className="flex h-full flex-col rounded-2xl border border-line-soft bg-white p-5 shadow-[0_6px_24px_-18px_rgba(19,56,38,0.35)] sm:p-6">
      <div className="flex items-start gap-3">
        <span className="relative size-11 shrink-0 overflow-hidden rounded-lg border border-line-soft bg-tertiary">
          <MediaImage src={shop.logoUrl} alt={`${shop.name} 로고`} sizes="44px" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg leading-tight font-medium text-neutral">{shop.name}</h3>
          <p className="mt-0.5 truncate text-[11px] font-semibold tracking-[0.04em] text-neutral-700">
            {shopUrlLabel(shop.shopUrl)}
          </p>
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium",
            status.className
          )}
        >
          <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
          {status.label}
        </span>
      </div>

      <div className="mt-4 flex-1 border-t border-line-soft pt-4 text-[13px]">
        {owner ? (
          <p className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-neutral-500">
              <DashboardIcon name="users" size={16} />
              구성원
            </span>
            <span className="font-mono font-semibold text-neutral">
              {shop.memberCount} / {SHOP_LIMITS.maxMembers}명
            </span>
          </p>
        ) : (
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
            <dt className="text-neutral-500">권한</dt>
            <dd className="text-right font-medium text-neutral">스태프 권한</dd>
            <dt className="text-neutral-500">참여일</dt>
            <dd className="text-right font-mono text-neutral">
              {shop.joinedAt ? dotDate(shop.joinedAt) : "-"}
            </dd>
          </dl>
        )}
      </div>

      {!canEnterStudio(shop) ? (
        <div className="mt-5">
          <p className="flex h-11 items-center justify-center gap-2 rounded-lg bg-surface text-sm font-medium text-neutral-400">
            <DashboardIcon name="lock" size={16} />
            스튜디오 이용 불가
          </p>
          <p className="mt-2 text-center text-[11px] leading-relaxed text-danger">
            운영 정지된 쇼핑몰이에요. 판매자 고객센터(1588-0000)로 문의해 주세요.
          </p>
        </div>
      ) : (
        <Link
          href={studioHref(shop.shopUuid)}
          className={cn(
            "mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors",
            owner
              ? "border border-secondary-300 bg-page text-neutral hover:border-secondary hover:bg-tertiary"
              : "bg-primary-deep text-white hover:bg-primary"
          )}
        >
          {owner ? "오너 대시보드 이동" : "직원 대시보드 이동"}
          <Icon name="arrowRight" size={16} />
          <span className="sr-only">: {shop.name}</span>
        </Link>
      )}
    </article>
  );
}
