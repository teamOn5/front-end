"use client";

import { useState } from "react";

import { cn } from "@/lib/cn";
import { shopHref } from "@/lib/shop/shopRoutes";
import {
  SHOP_PRODUCT_GROUPS,
  type ShopProduct,
  type ShopProductGroup,
} from "@/service/product/shop/shopProductPort";

import { ShopProductCard } from "../common/ShopProductCard";
import { ShopSectionHeading } from "../common/ShopSectionHeading";

/** 분류 버튼 (디자인: 전체 · 아우터 · 상의 · 잡화 & 가방) */
const CHIPS = SHOP_PRODUCT_GROUPS.filter((group) => group.value !== "BOTTOM");

/**
 * 베스트 아카이브 컬렉션 (베스트 순위 4개)
 * - 구독 후: 분류 버튼으로 거른다 + 별점·리뷰
 * - 구독 전: 컬렉션 전체보기 링크 + 무료배송
 */
export function BestCollection({
  shopUuid,
  products,
  subscribed,
}: {
  shopUuid: string;
  products: ShopProduct[];
  subscribed: boolean;
}) {
  const [group, setGroup] = useState<ShopProductGroup | "ALL">("ALL");
  const ranked = products
    .filter((product) => product.bestRank !== null)
    .sort((a, b) => (a.bestRank ?? 0) - (b.bestRank ?? 0));
  // 분류를 고르면 그 분류의 상품을 베스트 순 → 나머지 순으로 4개
  const pool =
    group === "ALL"
      ? ranked
      : [...ranked, ...products.filter((product) => product.bestRank === null)].filter(
          (product) => product.group === group
        );
  const shown = pool.slice(0, 4);

  return (
    <section aria-labelledby="shop-best-title">
      <ShopSectionHeading
        eyebrow={subscribed ? "CURATION" : "CURATED ESSENTIALS"}
        title="베스트 아카이브 컬렉션"
        titleId="shop-best-title"
        more={
          subscribed
            ? undefined
            : { href: shopHref(shopUuid, "products"), label: "컬렉션 전체보기" }
        }
        aside={
          subscribed ? (
            <div role="group" aria-label="분류" className="flex flex-wrap gap-1.5">
              {CHIPS.map((chip) => (
                <button
                  key={chip.value}
                  type="button"
                  onClick={() => setGroup(chip.value)}
                  aria-pressed={group === chip.value}
                  className={cn(
                    "h-8 rounded-full px-3.5 text-[11px] font-semibold transition-colors",
                    group === chip.value
                      ? "bg-primary text-white"
                      : "bg-white text-neutral-500 hover:bg-tertiary hover:text-neutral"
                  )}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          ) : undefined
        }
      />
      {shown.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-white/60 px-4 py-12 text-center text-xs text-neutral-500">
          이 분류의 상품이 아직 없어요.
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-4">
          {shown.map((product, index) => (
            <li key={product.productId}>
              <ShopProductCard
                product={product}
                rank={group === "ALL" ? product.bestRank : index + 1}
                footer={subscribed ? "rating" : "shipping"}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
