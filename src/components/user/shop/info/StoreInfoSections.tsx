import type { ReactNode } from "react";

import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import { MediaImage } from "@/components/shared/media/MediaImage";
import { Icon } from "@/components/shared/ui/Icon";
import { formatPrice } from "@/lib/money";
import type { StorefrontInfo, StorefrontShop } from "@/service/shop/storefront/storefrontPort";

/**
 * 스토어 정보 탭 (세로로 짧게 3줄)
 * 1) 스토어 소개 (+ 배너)   2) 배송 | 교환·반품   3) 고객센터 | 사업자 정보
 * 모든 값은 판매자가 스튜디오 "스토어 정보 수정"에서 바꾼 값이다.
 */

const card = "rounded-2xl border border-line-soft bg-white p-5 sm:p-6";

function CardHeader({
  icon,
  title,
  titleId,
  tag,
}: {
  icon: ReactNode;
  title: string;
  titleId: string;
  tag?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 id={titleId} className="flex items-center gap-2.5 text-base font-semibold text-neutral">
        <span className="flex size-8 items-center justify-center rounded-lg bg-surface text-secondary">
          {icon}
        </span>
        {title}
      </h2>
      {tag && (
        <span className="shrink-0 rounded-full bg-surface px-2.5 py-1 text-[10px] font-semibold text-secondary">
          {tag}
        </span>
      )}
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2.5 text-xs">
      <dt className="shrink-0 text-neutral-500">{label}</dt>
      <dd className="min-w-0 text-right break-keep text-neutral">{children}</dd>
    </div>
  );
}

/** 2024-09-01T09:00:00 → 2024.09 (시간대와 상관없이 앞자리만) */
function yearMonth(iso: string | null) {
  if (!iso) return "-";
  return iso.slice(0, 7).replace("-", ".");
}

/** 1) 스토어 소개 */
export function AboutSection({ shop }: { shop: StorefrontShop }) {
  const facts = [
    { label: "스토어 주소", value: shop.shopUrl ? `livepick.kr/shop/${shop.shopUrl}` : "-" },
    { label: "운영 상태", value: shop.shopStatus === "INACTIVE" ? "휴업 중" : "영업 중" },
    { label: "입점", value: yearMonth(shop.createdAt) },
    { label: "쇼룸", value: shop.shopAddress ?? "온라인 전용" },
  ];
  return (
    <section
      aria-labelledby="shop-about-title"
      className={`${card} grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-center xl:gap-8`}
    >
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 font-display text-[10px] font-bold tracking-[0.12em] text-secondary">
          <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
          ABOUT STORE
        </p>
        <h2
          id="shop-about-title"
          className="mt-2 font-display text-xl font-bold tracking-tight text-neutral sm:text-2xl"
        >
          {shop.shopName}
        </h2>
        <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-neutral-700">
          {shop.shopDescription || "아직 등록된 스토어 소개가 없어요."}
        </p>
        {/* 글자를 자르지 않고 줄바꿈으로 전부 보여준다 (모바일 1열 → 2열). 배너는 칸이 넉넉한 xl부터 옆에 둔다 */}
        <dl className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {facts.map((fact) => (
            <div key={fact.label} className="min-w-0 rounded-xl bg-surface px-4 py-3">
              <dt className="text-xs text-neutral-500">{fact.label}</dt>
              <dd className="mt-1 text-sm leading-snug font-semibold break-words break-keep text-neutral">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      {shop.bannerUrl && (
        <div className="relative hidden aspect-[16/10] overflow-hidden rounded-xl bg-surface xl:block">
          <MediaImage src={shop.bannerUrl} alt={`${shop.shopName} 대표 이미지`} sizes="320px" />
        </div>
      )}
    </section>
  );
}

/** 2) 배송 정책 | 교환·반품 */
export function PolicyCards({ info }: { info: StorefrontInfo }) {
  const { shipping } = info;
  if (!shipping.courier)
    return (
      <p className={cn(card, "text-xs text-neutral-500")}>
        배송 · 교환/반품 안내가 아직 등록되지 않았어요.
      </p>
    );
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <section aria-labelledby="shop-shipping-title" className={card}>
        <CardHeader
          icon={<Icon name="truck" size={16} />}
          title="배송 정책"
          titleId="shop-shipping-title"
          tag={shipping.courier}
        />
        <dl className="mt-3 divide-y divide-line-soft">
          <Row label="기본 배송비">
            <strong className="font-mono text-[13px]">{formatPrice(shipping.baseFee)}</strong>
          </Row>
          <Row label="무료 배송">
            <strong className="font-mono text-[13px] text-secondary">
              {formatPrice(shipping.freeThreshold)}
            </strong>{" "}
            이상 구매 시
          </Row>
          <Row label="제주·도서산간">
            <span className="font-mono">+{formatPrice(shipping.remoteExtraFee)}</span>
          </Row>
        </dl>
      </section>

      <section aria-labelledby="shop-returns-title" className={card}>
        <CardHeader
          icon={<DashboardIcon name="swap" size={16} />}
          title="교환 및 반품"
          titleId="shop-returns-title"
          tag="수령 후 7일 이내"
        />
        <dl className="mt-3 divide-y divide-line-soft">
          <Row label="반품 택배사">{shipping.courier}</Row>
          <Row label="반품지">
            ({shipping.returnZipCode}) {shipping.returnAddress}
            {shipping.returnAddressDetail && (
              <span className="block text-[11px] text-neutral-500">
                {shipping.returnAddressDetail}
              </span>
            )}
          </Row>
        </dl>
        <p className="mt-2 text-[10px] leading-relaxed text-neutral-400">
          상품 하자·오배송은 판매자가 배송비를 부담해요. 단순 변심은 왕복 배송비가 들어요.
        </p>
      </section>
    </div>
  );
}

/** 3) 고객센터 | 사업자 정보 */
export function ContactAndBusiness({ shop, info }: { shop: StorefrontShop; info: StorefrontInfo }) {
  const { business } = info;
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <section aria-labelledby="shop-cs-title" className={card}>
        <CardHeader
          icon={<Icon name="headset" size={16} />}
          title="고객센터"
          titleId="shop-cs-title"
        />
        <p className="mt-3 font-mono text-[28px] leading-none font-bold tracking-tight text-neutral">
          {shop.customerServicePhone ?? "-"}
        </p>
        <dl className="mt-3 divide-y divide-line-soft">
          <Row label="운영 시간">{info.customerServiceHours || "-"}</Row>
          <Row label="이메일">
            {shop.customerServiceEmail ? (
              <a
                href={`mailto:${shop.customerServiceEmail}`}
                className="break-all hover:text-secondary"
              >
                {shop.customerServiceEmail}
              </a>
            ) : (
              "-"
            )}
          </Row>
        </dl>
      </section>

      <section aria-labelledby="shop-business-title" className={card}>
        <CardHeader
          icon={<DashboardIcon name="fileText" size={16} />}
          title="사업자 정보"
          titleId="shop-business-title"
          tag={
            business?.verified ? (
              <span className="inline-flex items-center gap-1">
                <DashboardIcon name="shieldCheck" size={11} />
                인증 완료
              </span>
            ) : undefined
          }
        />
        {business ? (
          <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
            {[
              { label: "상호", value: business.businessName },
              { label: "대표자", value: business.representativeName },
              { label: "사업자등록번호", value: business.businessNumber, mono: true },
              { label: "통신판매업신고", value: business.ecommerceLicenseNumber ?? "-" },
            ].map((row) => (
              <div key={row.label} className="min-w-0">
                <dt className="text-[10px] text-neutral-500">{row.label}</dt>
                <dd
                  className={`mt-0.5 text-xs font-semibold break-all text-neutral ${row.mono ? "font-mono" : ""}`}
                >
                  {row.value}
                </dd>
              </div>
            ))}
            <div className="sm:col-span-2">
              <dt className="text-[10px] text-neutral-500">사업장 소재지</dt>
              <dd className="mt-0.5 text-xs font-semibold text-neutral">
                {business.businessAddress}
              </dd>
            </div>
          </dl>
        ) : (
          <p className="mt-6 text-center text-xs text-neutral-500">
            등록된 사업자 정보가 아직 없어요.
          </p>
        )}
      </section>
    </div>
  );
}
