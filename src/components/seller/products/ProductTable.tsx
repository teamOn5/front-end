"use client";

import Image from "@/components/shared/media/AppImage";
import Link from "next/link";
import { useState } from "react";

import { StudioPagination, studioCardClass } from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import {
  PRODUCT_BADGE_LABEL,
  productCategoryShort,
  stockStateOf,
  totalStockOf,
  type ProductBadge,
  type ProductList,
  type SellerProduct,
  type StockState,
} from "@/service/product/manage/productManagePort";

import { won } from "./productMedia";

type ProductTableProps = {
  shopUuid: string;
  list: ProductList;
  loading: boolean;
  selected: Set<string>;
  onSelect: (productIds: string[], checked: boolean) => void;
  onPageChange: (page: number) => void;
  stockingId: string | null;
  onStockIn: (product: SellerProduct, quantity: number) => void;
};

const BADGE_CLASS: Record<ProductBadge, string> = {
  BARCODE_LINKED: "bg-tertiary text-secondary",
  HOT_ORDER: "bg-danger/10 text-danger",
  LIMITED: "bg-surface text-neutral-500",
  RESTOCK_WAITING: "bg-amber-50 text-amber-700",
};

const STOCK_LABEL: Record<StockState, string> = {
  NORMAL: "정상 재고",
  LOW: "품절 임박",
  SOLD_OUT: "일시 품절",
};

const STOCK_IN_LABEL: Record<StockState, string> = {
  NORMAL: "간편 입고",
  LOW: "긴급 입고",
  SOLD_OUT: "입고 등록",
};

/** 등록 상품 표 (옵션 매트릭스 · 가용 재고 현황 · 재고 관리 액션) */
export function ProductTable({
  shopUuid,
  list,
  loading,
  selected,
  onSelect,
  onPageChange,
  stockingId,
  onStockIn,
}: ProductTableProps) {
  const rows = list.content;
  const allChecked = rows.length > 0 && rows.every((row) => selected.has(row.productId));
  const from = list.totalElements === 0 ? 0 : list.page * list.size + 1;
  const to = list.page * list.size + rows.length;

  return (
    <section aria-label="등록 상품 목록" className={cn(studioCardClass, "overflow-hidden")}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1040px] text-left text-xs">
          <thead className="border-b border-line-soft bg-page/60 text-[11px] font-semibold text-neutral-700">
            <tr>
              <th scope="col" className="w-12 py-4 pl-5">
                <input
                  type="checkbox"
                  checked={allChecked}
                  onChange={(event) =>
                    onSelect(
                      rows.map((row) => row.productId),
                      event.target.checked
                    )
                  }
                  aria-label="이 쪽 상품 모두 고르기"
                  className="size-4 accent-primary"
                />
              </th>
              <th scope="col" className="w-20 px-3 text-center">
                썸네일
              </th>
              <th scope="col" className="min-w-56 px-3">
                상품명 / SKU 식별코드
              </th>
              <th scope="col" className="w-20 px-2 text-center whitespace-nowrap">
                카테고리
              </th>
              <th scope="col" className="w-28 px-3 text-right">
                정상가 / 판매가
              </th>
              <th scope="col" className="px-3">
                옵션 매트릭스
              </th>
              <th scope="col" className="w-36 px-3 text-center">
                가용 재고 현황
              </th>
              <th scope="col" className="w-44 px-5 text-center">
                재고 관리 액션
              </th>
            </tr>
          </thead>
          <tbody className={cn("divide-y divide-line-soft", loading && "opacity-50")}>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-16 text-center text-sm text-neutral-500">
                  조건에 맞는 상품이 없어요.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <ProductRow
                  key={row.productId}
                  shopUuid={shopUuid}
                  row={row}
                  checked={selected.has(row.productId)}
                  onCheck={(checked) => onSelect([row.productId], checked)}
                  stocking={stockingId === row.productId}
                  onStockIn={(quantity) => onStockIn(row, quantity)}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
      <footer className="flex flex-col items-center justify-between gap-3 border-t border-line-soft px-5 py-4 sm:flex-row">
        <p className="text-xs text-neutral-500">
          표시 중:{" "}
          <strong className="text-neutral">
            {from} - {to}
          </strong>{" "}
          / 전체{" "}
          <strong className="text-neutral">{list.totalElements.toLocaleString("ko-KR")}</strong>{" "}
          상품
        </p>
        <StudioPagination
          page={list.page}
          totalPages={list.totalPages}
          onChange={onPageChange}
          disabled={loading}
        />
      </footer>
    </section>
  );
}

type RowProps = {
  shopUuid: string;
  row: SellerProduct;
  checked: boolean;
  onCheck: (checked: boolean) => void;
  stocking: boolean;
  onStockIn: (quantity: number) => void;
};

function ProductRow({ shopUuid, row, checked, onCheck, stocking, onStockIn }: RowProps) {
  const [stockOpen, setStockOpen] = useState(false);
  const [quantity, setQuantity] = useState("10");
  const state = stockStateOf(row);
  const total = totalStockOf(row.options);
  const shown = row.options.slice(0, 2);
  const editHref = `/studio/${encodeURIComponent(shopUuid)}/products/${encodeURIComponent(row.productId)}/edit`;
  const quantityId = `stock-in-${row.productId}`;

  return (
    <tr className="align-middle">
      <td className="py-4 pl-5">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onCheck(event.target.checked)}
          aria-label={`${row.productName} 고르기`}
          className="size-4 accent-primary"
        />
      </td>
      <td className="px-3">
        <div className="relative mx-auto size-12 overflow-hidden rounded-lg border border-line-soft bg-surface">
          {row.thumbnailUrl ? (
            <Image src={row.thumbnailUrl} alt="" fill sizes="48px" className="object-cover" />
          ) : (
            <span className="grid size-full place-items-center text-neutral-400">
              <DashboardIcon name="image" size={16} />
            </span>
          )}
        </div>
      </td>
      <td className="px-3">
        <p className="text-[13px] font-semibold text-neutral">{row.productName}</p>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] text-neutral-400">
          <span className="whitespace-nowrap">SKU: {row.sku}</span>
          {row.badge ? (
            <span
              className={cn(
                "rounded px-1.5 py-0.5 font-sans font-medium whitespace-nowrap",
                BADGE_CLASS[row.badge]
              )}
            >
              {PRODUCT_BADGE_LABEL[row.badge]}
            </span>
          ) : null}
        </p>
      </td>
      <td className="px-2 text-center">
        <span className="inline-block rounded border border-line-soft bg-page px-1.5 py-1 text-[10px] whitespace-nowrap text-neutral-700">
          {productCategoryShort(row.category)}
        </span>
      </td>
      <td className="px-3 text-right">
        {row.salePrice ? (
          <>
            <p className="text-[10px] text-neutral-400 line-through">{won(row.price)}</p>
            <p className="mt-0.5 text-[13px] font-bold text-neutral">{won(row.salePrice)}</p>
          </>
        ) : (
          <>
            <p className="text-[10px] text-neutral-400">정상가</p>
            <p className="mt-0.5 text-[13px] font-bold text-neutral">{won(row.price)}</p>
          </>
        )}
      </td>
      <td className="px-3">
        <ul className="flex flex-wrap gap-1.5">
          {shown.map((option) => {
            const empty = option.stock === 0;
            const soldOut = state === "SOLD_OUT";
            return (
              <li
                key={option.optionId}
                className={cn(
                  "rounded border px-2 py-1 font-mono text-[10px]",
                  soldOut
                    ? "border-line-soft text-neutral-300"
                    : empty
                      ? "border-danger/30 bg-danger/5 text-danger"
                      : "border-line-soft bg-page text-neutral-700"
                )}
              >
                {[option.color, option.size].filter(Boolean).join(" / ")} ({option.stock})
              </li>
            );
          })}
        </ul>
        <p className="mt-1.5 text-[10px] text-neutral-400">총 {row.options.length}개 옵션 조합</p>
      </td>
      <td className="px-3">
        <div className="flex items-center justify-center gap-2">
          <span
            className={cn(
              "rounded px-1.5 py-1 text-center text-[10px] leading-tight font-semibold",
              state === "NORMAL" && "bg-tertiary text-secondary",
              state === "LOW" && "bg-danger/10 text-danger",
              state === "SOLD_OUT" && "bg-surface text-neutral-500"
            )}
          >
            {STOCK_LABEL[state]}
          </span>
          <p
            className={cn(
              "text-lg font-bold",
              state === "LOW"
                ? "text-danger"
                : state === "SOLD_OUT"
                  ? "text-neutral-300"
                  : "text-neutral"
            )}
          >
            {total}
            <span className="ml-1 text-[10px] font-medium text-neutral-400">pcs</span>
          </p>
        </div>
        <p
          className={cn(
            "mt-1 text-center text-[10px]",
            state === "LOW" ? "font-medium text-danger" : "text-neutral-400"
          )}
        >
          {state === "SOLD_OUT" && row.restockDate
            ? `재입고 예정일: ${row.restockDate.slice(5).replace("-", ".")}`
            : state === "LOW"
              ? `안전재고(${row.safetyStock} pcs) 미달`
              : `안전재고 기준: ${row.safetyStock} pcs`}
        </p>
      </td>
      <td className="px-5">
        <div className="flex items-center justify-center gap-2">
          <Link
            href={editHref}
            className="inline-flex h-10 items-center rounded-lg border border-line bg-white px-3 text-[11px] whitespace-nowrap font-medium text-neutral transition-colors hover:border-secondary hover:text-secondary"
          >
            옵션 수정
          </Link>
          <button
            type="button"
            onClick={() => setStockOpen((open) => !open)}
            aria-expanded={stockOpen}
            aria-controls={quantityId}
            disabled={stocking}
            className={cn(
              "inline-flex h-10 items-center gap-1 rounded-lg px-3 text-[11px] font-semibold whitespace-nowrap transition-colors disabled:opacity-60",
              state === "NORMAL" &&
                "border border-secondary/40 bg-tertiary/40 text-secondary hover:bg-tertiary",
              state === "LOW" && "bg-primary text-white hover:bg-primary-800",
              state === "SOLD_OUT" &&
                "border border-line bg-white text-neutral hover:border-secondary"
            )}
          >
            <DashboardIcon name="plus" size={12} />
            {stocking ? "입고 중…" : STOCK_IN_LABEL[state]}
          </button>
        </div>
        {stockOpen ? (
          <form
            id={quantityId}
            className="mt-2 flex items-center justify-center gap-1.5"
            onSubmit={(event) => {
              event.preventDefault();
              const amount = Number(quantity);
              if (!Number.isInteger(amount) || amount <= 0) return;
              onStockIn(amount);
              setStockOpen(false);
            }}
          >
            <label htmlFor={`${quantityId}-input`} className="sr-only">
              입고 수량
            </label>
            <input
              id={`${quantityId}-input`}
              type="number"
              min={1}
              max={10000}
              inputMode="numeric"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              className="h-8 w-16 rounded-md border border-line-soft px-2 text-right text-xs"
            />
            <span className="text-[10px] text-neutral-500">pcs</span>
            <button
              type="submit"
              className="h-8 rounded-md bg-primary px-2.5 text-[11px] font-semibold text-white"
            >
              입고
            </button>
          </form>
        ) : null}
      </td>
    </tr>
  );
}
