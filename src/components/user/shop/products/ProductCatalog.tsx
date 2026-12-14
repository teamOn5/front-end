"use client";

import { useMemo, useState } from "react";

import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/count";
import {
  SHOP_PRODUCT_GROUPS,
  type ShopProduct,
  type ShopProductGroup,
} from "@/service/product/shop/shopProductPort";

import { ShopProductCard } from "../common/ShopProductCard";

type Sort = "RECOMMEND" | "NEWEST" | "PRICE_ASC" | "PRICE_DESC" | "REVIEWS";

const SORTS: { value: Sort; label: string }[] = [
  { value: "RECOMMEND", label: "추천순" },
  { value: "NEWEST", label: "최신 등록순" },
  { value: "PRICE_ASC", label: "낮은 가격순" },
  { value: "PRICE_DESC", label: "높은 가격순" },
  { value: "REVIEWS", label: "리뷰 많은순" },
];

function sortProducts(list: ShopProduct[], sort: Sort) {
  const copy = [...list];
  switch (sort) {
    case "NEWEST":
      return copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    case "PRICE_ASC":
      return copy.sort((a, b) => a.price - b.price);
    case "PRICE_DESC":
      return copy.sort((a, b) => b.price - a.price);
    case "REVIEWS":
      return copy.sort((a, b) => b.reviewCount - a.reviewCount);
    default:
      // 베스트 순위 먼저, 나머지는 등록 순서
      return copy.sort((a, b) => (a.bestRank ?? 99) - (b.bestRank ?? 99));
  }
}

/** 전체 상품 (분류 · 정렬). (임시) 상품 목록 API 가 없어 가짜 데이터를 화면에서 거른다 */
export function ProductCatalog({ products }: { products: ShopProduct[] }) {
  const [group, setGroup] = useState<ShopProductGroup | "ALL">("ALL");
  const [sort, setSort] = useState<Sort>("RECOMMEND");

  const shown = useMemo(
    () =>
      sortProducts(
        group === "ALL" ? products : products.filter((product) => product.group === group),
        sort
      ),
    [products, group, sort]
  );

  return (
    <section aria-labelledby="shop-products-title">
      <p className="font-display text-[10px] font-bold tracking-[0.12em] text-secondary">
        ALL PRODUCTS
      </p>
      <h2
        id="shop-products-title"
        className="mt-1 flex items-center gap-2 text-2xl font-bold tracking-tight text-neutral sm:text-[28px]"
      >
        전체 상품
        <span className="rounded-full bg-tertiary px-2 py-0.5 text-[11px] font-bold text-secondary">
          {formatCount(shown.length)}개
        </span>
      </h2>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="상품 분류" className="flex flex-wrap gap-1.5">
          {SHOP_PRODUCT_GROUPS.map((chip) => (
            <button
              key={chip.value}
              type="button"
              onClick={() => setGroup(chip.value)}
              aria-pressed={group === chip.value}
              className={cn(
                "h-8 rounded-full px-3.5 text-[11px] font-semibold transition-colors",
                group === chip.value
                  ? "bg-primary text-white"
                  : "bg-surface text-neutral-500 hover:bg-tertiary hover:text-neutral"
              )}
            >
              {chip.label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-[11px] text-neutral-500">
          <span className="sr-only">정렬</span>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as Sort)}
            className="h-9 rounded-lg border border-line-soft bg-white px-3 text-xs text-neutral outline-none focus:border-secondary"
          >
            {SORTS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {shown.length === 0 ? (
        <p className="mt-5 rounded-2xl border border-dashed border-line bg-white/60 px-4 py-16 text-center text-xs text-neutral-500">
          이 분류의 상품이 아직 없어요.
        </p>
      ) : (
        <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 lg:gap-4 xl:grid-cols-4">
          {shown.map((product) => (
            <li key={product.productId}>
              <ShopProductCard product={product} rank={product.bestRank} footer="rating" />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
