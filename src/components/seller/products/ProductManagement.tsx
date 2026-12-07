"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";

import {
  bulkSafetyStockAction,
  bulkSaleStatusAction,
  loadProductsAction,
  stockInAction,
} from "@/app/(seller)/studio/[shopUuid]/products/actions";
import {
  StudioNoticeBar,
  StudioPageHeading,
  studioCardClass,
  studioInputClass,
  studioOutlineButtonClass,
  studioPrimaryButtonClass,
  type StudioNotice,
} from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import { downloadCsv } from "@/lib/seller/csv";
import {
  PRODUCT_CATEGORIES,
  PRODUCT_SALE_STATUS_LABEL,
  productCategoryLabel,
  totalStockOf,
  type ProductList,
  type ProductListQuery,
  type ProductSummary,
  type SellerProduct,
} from "@/service/product/manage/productManagePort";

import { ProductKpiCards } from "./ProductKpiCards";
import { ProductQuickForm } from "./ProductQuickForm";
import { ProductTable } from "./ProductTable";

type ProductManagementProps = {
  shopUuid: string;
  initialList: ProductList;
  initialQuery: ProductListQuery;
  initialSummary: ProductSummary;
};

const tabClass =
  "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs whitespace-nowrap transition-colors";

/** 상품 및 가용 재고 관리 (오너·직원 공통) */
export function ProductManagement({
  shopUuid,
  initialList,
  initialQuery,
  initialSummary,
}: ProductManagementProps) {
  const [list, setList] = useState(initialList);
  const [query, setQuery] = useState(initialQuery);
  const [summary, setSummary] = useState(initialSummary);
  const [notice, setNotice] = useState<StudioNotice>(null);
  const [keyword, setKeyword] = useState(initialQuery.keyword);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [safetyValue, setSafetyValue] = useState("10");
  const [stockingId, setStockingId] = useState<string | null>(null);
  const [syncedAt, setSyncedAt] = useState<"just" | "loading">("just");
  const [loading, startLoading] = useTransition();
  const [working, startWorking] = useTransition();
  const formRef = useRef<HTMLElement>(null);

  const message = (tone: "success" | "error" | "info", text: string) => setNotice({ tone, text });

  const load = (next: ProductListQuery, after?: () => void) => {
    setQuery(next);
    setSyncedAt("loading");
    startLoading(async () => {
      const result = await loadProductsAction(shopUuid, next);
      setSyncedAt("just");
      if (!result.ok) {
        message("error", result.message);
        return;
      }
      setList(result.data.list);
      if (result.data.summary) setSummary(result.data.summary);
      after?.();
    });
  };

  const select = (productIds: string[], checked: boolean) =>
    setSelected((prev) => {
      const next = new Set(prev);
      for (const id of productIds) {
        if (checked) next.add(id);
        else next.delete(id);
      }
      return next;
    });

  const requireSelection = () => {
    if (selected.size > 0) return [...selected];
    message("info", "먼저 표에서 상품을 골라 주세요.");
    return null;
  };

  const pauseSelected = () => {
    const ids = requireSelection();
    if (!ids) return;
    startWorking(async () => {
      const result = await bulkSaleStatusAction(shopUuid, ids, "HIDDEN");
      if (!result.ok) {
        message("error", result.message);
        return;
      }
      setSelected(new Set());
      load(query, () =>
        message(
          "success",
          `상품 ${ids.length}개를 판매중지(${PRODUCT_SALE_STATUS_LABEL.HIDDEN})로 바꿨어요.`
        )
      );
    });
  };

  const applySafety = () => {
    const ids = requireSelection();
    if (!ids) return;
    const value = Number(safetyValue);
    if (!Number.isInteger(value) || value < 0) {
      message("error", "안전재고는 0 이상 숫자로 입력해 주세요.");
      return;
    }
    startWorking(async () => {
      const result = await bulkSafetyStockAction(shopUuid, ids, value);
      if (!result.ok) {
        message("error", result.message);
        return;
      }
      setSafetyOpen(false);
      setSelected(new Set());
      load(query, () =>
        message("success", `상품 ${ids.length}개의 안전재고를 ${value}개로 맞췄어요.`)
      );
    });
  };

  const stockIn = (product: SellerProduct, quantity: number) => {
    setStockingId(product.productId);
    startWorking(async () => {
      const result = await stockInAction(shopUuid, product.productId, quantity);
      setStockingId(null);
      if (!result.ok) {
        message("error", result.message);
        return;
      }
      load(query, () => message("success", `${product.productName} ${quantity}개를 입고했어요.`));
    });
  };

  const exportCsv = () => {
    downloadCsv(`${shopUuid}-products-page${list.page + 1}.csv`, [
      [
        "상품 ID",
        "상품명",
        "SKU",
        "카테고리",
        "정상가",
        "판매가",
        "판매 상태",
        "옵션 수",
        "가용 재고",
        "안전재고",
      ],
      ...list.content.map((item) => [
        item.productId,
        item.productName,
        item.sku,
        productCategoryLabel(item.category),
        item.price,
        item.salePrice ?? "",
        PRODUCT_SALE_STATUS_LABEL[item.saleStatus],
        item.options.length,
        totalStockOf(item.options),
        item.safetyStock,
      ]),
    ]);
    message("success", "지금 보이는 상품 목록을 엑셀(CSV)로 내려받았어요.");
  };

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <StudioPageHeading
        crumbs={["스토어 카탈로그", "실시간 재고 & 옵션 제어"]}
        title="상품 및 가용 재고 관리"
        description="라이브 방송 송출 및 온사이트 주문 결제 시스템과 동기화된 가용 재고를 정밀 제어하고 긴급 입고를 처리합니다."
        actions={
          <>
            <button
              type="button"
              onClick={() => load(query, () => message("success", "재고를 다시 동기화했어요."))}
              disabled={loading}
              className={cn(studioOutlineButtonClass, "h-11 text-xs")}
            >
              <span className="size-2 rounded-full bg-accent" aria-hidden="true" />
              {syncedAt === "loading" ? "동기화 중…" : "동기화 완료: 방금 전"}
              <DashboardIcon name="sync" size={14} className="text-neutral-400" />
            </button>
            <Link
              href={`/studio/${encodeURIComponent(shopUuid)}/products/new`}
              className={cn(studioPrimaryButtonClass, "h-11")}
            >
              <DashboardIcon name="plus" size={16} />
              신규 상품 등록
            </Link>
          </>
        }
      />

      <ProductKpiCards summary={summary} />

      <StudioNoticeBar notice={notice} />

      {/* 검색 · 분류 · 일괄 도구 */}
      <section
        aria-label="상품 찾기와 일괄 도구"
        className={cn(
          studioCardClass,
          "flex flex-col gap-3 p-4 lg:flex-row lg:items-end lg:justify-between"
        )}
      >
        <div className="flex min-w-0 flex-col gap-3">
          <form
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              load({ ...query, keyword: keyword.trim(), page: 0 });
            }}
            className="relative w-full lg:max-w-72"
          >
            <DashboardIcon
              name="search"
              size={15}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400"
            />
            <input
              type="search"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="상품명, SKU 바코드, 옵션 검색"
              aria-label="상품명, SKU 바코드, 옵션 검색"
              maxLength={50}
              className={cn(studioInputClass, "h-10 pl-9 text-xs")}
            />
          </form>
          <div
            role="tablist"
            aria-label="카테고리"
            className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]"
          >
            {[{ value: "ALL" as const, label: "전체" }, ...PRODUCT_CATEGORIES].map((tab) => {
              const active = query.category === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => load({ ...query, category: tab.value, page: 0 })}
                  className={cn(
                    tabClass,
                    active
                      ? "border-primary bg-primary font-semibold text-white"
                      : "border-line-soft bg-surface text-neutral-700 hover:border-secondary"
                  )}
                >
                  {tab.label}
                  <span
                    className={cn("text-[11px]", active ? "text-white/70" : "text-neutral-400")}
                  >
                    {list.categoryCounts[tab.value].toLocaleString("ko-KR")}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={pauseSelected}
              disabled={working}
              className={cn(studioOutlineButtonClass, "h-10 rounded-lg px-3.5 text-xs")}
            >
              <DashboardIcon name="pause" size={14} />
              선택 일괄 판매중지
              {selected.size > 0 ? (
                <span className="rounded-full bg-primary px-1.5 text-[10px] text-white">
                  {selected.size}
                </span>
              ) : null}
            </button>
            <button
              type="button"
              onClick={() => setSafetyOpen((open) => !open)}
              aria-expanded={safetyOpen}
              aria-controls="bulk-safety"
              className={cn(studioOutlineButtonClass, "h-10 rounded-lg px-3.5 text-xs")}
            >
              <DashboardIcon name="sliders" size={14} />
              안전재고 일괄 설정
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-secondary/40 bg-tertiary/40 px-3.5 text-xs font-semibold text-primary transition-colors hover:bg-tertiary"
            >
              <DashboardIcon name="download" size={14} />
              엑셀 내보내기
            </button>
          </div>
          {safetyOpen ? (
            <form
              id="bulk-safety"
              onSubmit={(event) => {
                event.preventDefault();
                applySafety();
              }}
              className="flex items-center justify-end gap-2 text-xs"
            >
              <label htmlFor="bulk-safety-input" className="text-neutral-500">
                고른 상품 {selected.size}개의 안전재고
              </label>
              <input
                id="bulk-safety-input"
                inputMode="numeric"
                value={safetyValue}
                onChange={(event) => setSafetyValue(event.target.value.replace(/[^\d]/g, ""))}
                className="h-9 w-20 rounded-md border border-line-soft px-2 text-right"
              />
              <span className="text-neutral-500">pcs</span>
              <button
                type="submit"
                disabled={working}
                className="h-9 rounded-md bg-primary px-3 font-semibold text-white disabled:opacity-60"
              >
                적용
              </button>
            </form>
          ) : null}
        </div>
      </section>

      <ProductTable
        shopUuid={shopUuid}
        list={list}
        loading={loading}
        selected={selected}
        onSelect={select}
        onPageChange={(page) => load({ ...query, page })}
        stockingId={stockingId}
        onStockIn={stockIn}
      />

      <ProductQuickForm
        ref={formRef}
        shopUuid={shopUuid}
        onMessage={message}
        onCreated={(product) => {
          setKeyword("");
          load({ ...query, category: "ALL", keyword: "", page: 0 }, () =>
            message("success", `${product.productName} 상품을 등록했어요.`)
          );
        }}
      />
    </div>
  );
}
