"use client";

import Image from "@/components/shared/media/AppImage";
import { useMemo, useState } from "react";

import { studioInputClass } from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import {
  PRODUCT_CATEGORIES,
  PRODUCT_SALE_STATUS_LABEL,
  type ProductCategory,
  type SellerProduct,
} from "@/service/product/manage/productManagePort";

const won = (value: number) => `₩${value.toLocaleString("ko-KR")}`;

type Picked = { productId: string; productOptionId: string };

/**
 * 라이브에 연결할 상품 고르기.
 * 상품이 많아도 찾기 쉽게: 이름·SKU 검색 + 카테고리 칩 → 상품을 누르면 옵션이 펼쳐지고, 옵션을 누르면 바로 연결된다.
 */
export function LiveProductPicker({
  products,
  emptyReason = null,
  picked,
  full,
  onPick,
}: {
  products: SellerProduct[];
  /** 고를 상품이 하나도 없을 때 보여 줄 이유 */
  emptyReason?: string | null;
  /** 이미 연결한 상품 옵션 */
  picked: Picked[];
  /** 최대 개수를 채웠으면 더 고를 수 없다 */
  full: boolean;
  onPick: (productId: string, optionId: string) => void;
}) {
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState<ProductCategory | "ALL">("ALL");
  const [openId, setOpenId] = useState<string | null>(null);

  const found = useMemo(() => {
    const word = keyword.trim().toLowerCase();
    return products.filter(
      (item) =>
        (category === "ALL" || item.category === category) &&
        (!word ||
          item.productName.toLowerCase().includes(word) ||
          item.sku.toLowerCase().includes(word))
    );
  }, [products, keyword, category]);

  const isPicked = (productId: string, optionId: string) =>
    picked.some((item) => item.productId === productId && item.productOptionId === optionId);
  const pickedCount = (productId: string) =>
    picked.filter((item) => item.productId === productId).length;

  return (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <DashboardIcon
          name="search"
          size={15}
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400"
        />
        <input
          type="search"
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="상품명 또는 SKU 로 검색"
          aria-label="연결할 상품 검색"
          disabled={full}
          className={cn(studioInputClass, "pl-9")}
        />
      </div>

      <div
        role="tablist"
        aria-label="상품 카테고리"
        className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]"
      >
        {[{ value: "ALL" as const, short: "전체" }, ...PRODUCT_CATEGORIES].map((item) => {
          const active = category === item.value;
          const count =
            item.value === "ALL"
              ? products.length
              : products.filter((product) => product.category === item.value).length;
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(item.value)}
              className={cn(
                "inline-flex h-8 shrink-0 items-center gap-1 rounded-full border px-3 text-[11px] whitespace-nowrap transition-colors",
                active
                  ? "border-primary bg-primary font-semibold text-white"
                  : "border-line-soft bg-surface text-neutral-700 hover:border-secondary"
              )}
            >
              {item.short}
              <span className={active ? "text-white/70" : "text-neutral-400"}>{count}</span>
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-xl border border-line-soft">
        <p className="flex items-center justify-between border-b border-line-soft bg-page px-3 py-2 text-[11px] text-neutral-500">
          <span>
            {full
              ? "최대 개수를 채웠어요. 빼고 다시 고를 수 있어요."
              : "상품을 눌러 옵션을 고르세요."}
          </span>
          <span className="tabular-nums">{found.length}개</span>
        </p>
        {found.length === 0 ? (
          <p className="py-8 text-center text-xs text-neutral-500">
            {products.length === 0
              ? (emptyReason ??
                "판매 중인 우리 쇼핑몰 상품이 없어요. 상품 및 재고 관리에서 상품을 먼저 등록하거나 판매 중으로 바꿔 주세요.")
              : "찾는 상품이 없어요. 검색어나 카테고리를 바꿔 보세요."}
          </p>
        ) : (
          <ul className="max-h-80 divide-y divide-line-soft overflow-y-auto overscroll-contain">
            {found.map((item) => {
              const open = openId === item.productId;
              const options = item.options.filter((option) => option.enabled);
              const stock = options.reduce((sum, option) => sum + Math.max(option.stock, 0), 0);
              const linked = pickedCount(item.productId);
              return (
                <li key={item.productId}>
                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : item.productId)}
                    aria-expanded={open}
                    disabled={full}
                    className={cn(
                      "flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-page disabled:cursor-not-allowed disabled:opacity-50",
                      open && "bg-tertiary/30"
                    )}
                  >
                    <span className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-page">
                      <Image
                        src={item.thumbnailUrl}
                        alt=""
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className="truncate text-[13px] font-semibold text-neutral">
                          {item.productName}
                        </span>
                        {item.saleStatus !== "ON_SALE" ? (
                          <span className="shrink-0 rounded bg-page px-1.5 py-0.5 text-[10px] text-neutral-500">
                            {PRODUCT_SALE_STATUS_LABEL[item.saleStatus]}
                          </span>
                        ) : null}
                        {linked > 0 ? (
                          <span className="shrink-0 rounded bg-tertiary px-1.5 py-0.5 text-[10px] font-semibold text-secondary">
                            {linked}개 연결됨
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-neutral-500">
                        {item.sku ? `${item.sku} · ` : ""}
                        {won(item.salePrice ?? item.price)} · 옵션 {options.length}개 · 재고 {stock}
                      </span>
                    </span>
                    <DashboardIcon
                      name="chevronRight"
                      size={14}
                      className={cn(
                        "shrink-0 text-neutral-400 transition-transform",
                        open && "rotate-90"
                      )}
                    />
                  </button>
                  {open ? (
                    <div className="flex flex-wrap gap-1.5 bg-tertiary/20 px-3 pt-1 pb-3 sm:pl-16">
                      {options.length === 0 ? (
                        <span className="text-[11px] text-neutral-500">
                          판매 중인 옵션이 없어요.
                        </span>
                      ) : (
                        options.map((option) => {
                          const done = isPicked(item.productId, option.optionId);
                          const soldOut = option.stock <= 0;
                          const label =
                            [option.color, option.size].filter(Boolean).join(" / ") || "기본";
                          return (
                            <button
                              key={option.optionId}
                              type="button"
                              onClick={() => onPick(item.productId, option.optionId)}
                              disabled={done || soldOut || full}
                              aria-label={`${item.productName} ${label} 연결`}
                              className={cn(
                                "inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-[11px] transition-colors disabled:cursor-not-allowed",
                                done
                                  ? "border-secondary bg-tertiary font-semibold text-secondary"
                                  : soldOut
                                    ? "border-line-soft bg-page text-neutral-400"
                                    : "border-line bg-white text-neutral-700 hover:border-secondary hover:text-secondary"
                              )}
                            >
                              <DashboardIcon name={done ? "check" : "plus"} size={12} />
                              {label}
                              {option.extraPrice > 0
                                ? ` (+${option.extraPrice.toLocaleString("ko-KR")}원)`
                                : ""}
                              <span className="text-neutral-400">
                                {done ? "· 연결됨" : soldOut ? "· 품절" : `· 재고 ${option.stock}`}
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
