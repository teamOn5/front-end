import Link from "next/link";

import { studioHref } from "@/config/seller/navigation";
import { cn } from "@/lib/cn";
import { formatWon } from "@/lib/money";
import type { ProductDashboard } from "@/service/product/dashboard/productDashboardPort";

import { CardUnavailable, DashboardCard } from "./DashboardCard";
import { DashboardIcon } from "./DashboardIcon";

/**
 * 실시간 인기 판매 상품 TOP 4
 * [#1] (카테고리) 상품명                     42건 판매
 *      ₩389,000 · 잔여 재고: 14개           ₩16,338,000
 * 오너는 아래에 "긴급 리오더 발주 추천" 줄이 더 있다.
 */
export function TopProductsCard({
  products,
  shopUuid,
  isOwner,
}: {
  products: ProductDashboard | null;
  shopUuid: string;
  isOwner: boolean;
}) {
  return (
    <DashboardCard
      icon="star"
      title={isOwner ? "실시간 인기 판매 상품" : "실시간 인기 판매 상품 (TOP 4)"}
      titleId="dashboard-top-products"
      description="실시간 주문 유입 및 판매량 기준 TOP 4 품목"
      action={
        <Link
          href={studioHref(shopUuid, "/products")}
          className="inline-flex items-center gap-0.5 text-xs font-semibold text-secondary hover:text-primary"
        >
          전체 상품 보기 ›
        </Link>
      }
    >
      {products ? (
        <>
          <ol className="space-y-2.5">
            {products.topProducts.map((product) => (
              <li
                key={product.productId}
                className="flex items-center gap-3 rounded-xl border border-line-soft bg-surface/50 p-3"
              >
                <span
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-lg font-mono text-xs font-bold",
                    product.rank === 1 ? "bg-primary-deep text-white" : "bg-white text-neutral-500"
                  )}
                >
                  #{product.rank}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex min-w-0 items-center gap-1.5">
                    <span className="shrink-0 rounded bg-white px-1.5 py-0.5 text-[10px] text-neutral-500">
                      {product.categoryName}
                    </span>
                    <span className="truncate text-[13px] font-bold text-neutral">
                      {product.name}
                    </span>
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-1.5 font-mono text-[11px] text-neutral-500">
                    <span className="font-semibold text-neutral-700">
                      {formatWon(product.price)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className={product.lowStock ? "font-semibold text-danger" : undefined}>
                      잔여 재고: {product.stock}개{product.lowStock ? " (품절임박)" : ""}
                    </span>
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-[13px] font-bold text-neutral">
                    <span className="font-mono">{product.soldCount}</span>건 판매
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-neutral-400">
                    {formatWon(product.revenue)}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          {isOwner && products.reorderSuggestionCount > 0 ? (
            <Link
              href={studioHref(shopUuid, "/products")}
              className="mt-auto flex items-center justify-between gap-2 rounded-xl bg-surface px-3 py-3 text-xs transition-colors hover:bg-tertiary/60 max-xl:mt-4"
            >
              <span className="inline-flex items-center gap-1.5 font-semibold text-neutral-700">
                <DashboardIcon name="box" size={15} className="text-secondary" />
                긴급 리오더 발주 추천 품목 {products.reorderSuggestionCount}종
              </span>
              <span className="font-semibold text-secondary">발주서 생성</span>
            </Link>
          ) : null}
        </>
      ) : (
        <CardUnavailable />
      )}
    </DashboardCard>
  );
}
