"use client";

import { useRef, useState, useTransition } from "react";

import {
  loadProductsAction,
  requestRestockAction,
} from "@/app/(seller)/studio/[shopUuid]/products/actions";
import {
  StudioNoticeBar,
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
  type LowStockProduct,
  type ProductList,
  type ProductListQuery,
  type ProductSaleStatus,
  type ProductSummary,
} from "@/service/product/manage/productManagePort";

import { LowStockPanel } from "./LowStockPanel";
import { ProductKpiCards } from "./ProductKpiCards";
import { ProductQuickForm } from "./ProductQuickForm";
import { ProductTable } from "./ProductTable";

type ProductManagementProps = {
  shopUuid: string;
  initialList: ProductList;
  initialQuery: ProductListQuery;
  initialSummary: ProductSummary;
};

const SALE_STATUSES = Object.keys(PRODUCT_SALE_STATUS_LABEL) as ProductSaleStatus[];

/** 상품 관리 & 등록 (오너·직원 공통) */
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
  const [searchOpen, setSearchOpen] = useState(Boolean(initialQuery.keyword));
  const [keyword, setKeyword] = useState(initialQuery.keyword);
  const [restockingId, setRestockingId] = useState<string | null>(null);
  const [loading, startLoading] = useTransition();
  const [, startRestock] = useTransition();
  const formRef = useRef<HTMLElement>(null);

  const message = (tone: "success" | "error" | "info", text: string) => setNotice({ tone, text });

  const load = (next: ProductListQuery) => {
    setQuery(next);
    startLoading(async () => {
      const result = await loadProductsAction(shopUuid, next);
      if (result.ok) setList(result.data);
      else message("error", result.message);
    });
  };

  const openForm = () => {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    formRef.current?.focus({ preventScroll: true });
  };

  const restock = (item: LowStockProduct) => {
    setRestockingId(item.productId);
    startRestock(async () => {
      const result = await requestRestockAction(shopUuid, item.productId, item.suggestedQuantity);
      setRestockingId(null);
      if (!result.ok) {
        message("error", result.message);
        return;
      }
      setSummary(result.data);
      message("success", `${item.productName} ${item.suggestedQuantity}개 발주를 요청했어요.`);
      load(query);
    });
  };

  const createOrderSheet = () => {
    downloadCsv(`${shopUuid}-restock-request.csv`, [
      ["상품 ID", "상품명", "현재 재고", "발주 수량"],
      ...summary.lowStock.map((item) => [
        item.productId,
        item.productName,
        item.totalStock,
        item.suggestedQuantity,
      ]),
    ]);
    message("success", "긴급 발주 요청서(CSV)를 내려받았어요.");
  };

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <h1 className="sr-only">상품 관리 & 등록</h1>
      <ProductKpiCards summary={summary} />

      <StudioNoticeBar notice={notice} />

      {/* 분류 탭 · 판매 상태 · 도구 */}
      <section
        aria-label="상품 찾기와 도구"
        className={cn(studioCardClass, "flex flex-col gap-3 p-3 sm:p-4")}
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div
            role="tablist"
            aria-label="카테고리"
            className="flex gap-1 overflow-x-auto rounded-xl bg-page p-1 [scrollbar-width:none]"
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
                    "shrink-0 rounded-lg px-3 py-2 text-xs whitespace-nowrap transition-colors sm:text-[13px]",
                    active
                      ? "bg-white font-semibold text-neutral shadow-sm"
                      : "text-neutral-500 hover:text-neutral"
                  )}
                >
                  {tab.label} ({list.categoryCounts[tab.value].toLocaleString("ko-KR")})
                </button>
              );
            })}
          </div>
          <div className="relative w-full sm:w-52">
            <select
              value={query.saleStatus}
              onChange={(event) =>
                load({
                  ...query,
                  saleStatus: event.target.value as ProductListQuery["saleStatus"],
                  page: 0,
                })
              }
              aria-label="판매 상태"
              className={cn(studioInputClass, "h-10 appearance-none pr-9 text-xs")}
            >
              <option value="ALL">판매 상태: 전체</option>
              {SALE_STATUSES.map((status) => (
                <option key={status} value={status}>
                  판매 상태: {PRODUCT_SALE_STATUS_LABEL[status]}
                </option>
              ))}
            </select>
            <DashboardIcon
              name="chevronDown"
              size={15}
              className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-neutral-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((open) => !open)}
            aria-expanded={searchOpen}
            aria-controls="product-search"
            aria-label="상품 검색"
            className={cn(studioOutlineButtonClass, "h-10 w-10 px-0")}
          >
            <DashboardIcon name="search" size={16} />
          </button>
          <button
            type="button"
            onClick={() =>
              message("info", "엑셀 일괄 등록은 상품 API가 연결되면 사용할 수 있어요.")
            }
            className={cn(studioOutlineButtonClass, "h-10 text-xs")}
          >
            <DashboardIcon name="upload" size={15} />
            엑셀 일괄 등록
          </button>
          <button
            type="button"
            onClick={() =>
              message("info", "재고 일괄 수정은 상품 API가 연결되면 사용할 수 있어요.")
            }
            className={cn(studioOutlineButtonClass, "h-10 text-xs")}
          >
            <DashboardIcon name="edit" size={15} />
            재고 일괄 수정
          </button>
          <button
            type="button"
            onClick={openForm}
            className={cn(studioPrimaryButtonClass, "h-10 text-xs")}
          >
            <DashboardIcon name="plus" size={15} />
            신규 상품 등록
          </button>
        </div>

        {searchOpen ? (
          <form
            id="product-search"
            role="search"
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              load({ ...query, keyword: keyword.trim(), page: 0 });
            }}
          >
            <input
              type="search"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="상품명 또는 관리코드(SKU)"
              aria-label="상품명 또는 관리코드 검색"
              className={cn(studioInputClass, "h-10 text-xs")}
            />
            <button type="submit" className={cn(studioPrimaryButtonClass, "h-10 shrink-0 text-xs")}>
              검색
            </button>
          </form>
        ) : null}
      </section>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] sm:gap-6">
        <div className="flex min-w-0 flex-col gap-5 sm:gap-6">
          <ProductTable
            list={list}
            loading={loading}
            onPageChange={(page) => load({ ...query, page })}
          />
          <LowStockPanel
            items={summary.lowStock}
            restockingId={restockingId}
            onRestock={restock}
            onCreateOrderSheet={createOrderSheet}
          />
        </div>
        <ProductQuickForm
          ref={formRef}
          shopUuid={shopUuid}
          nextSku={summary.nextSku}
          onMessage={message}
          onCreated={(product, latest) => {
            if (latest) setSummary(latest);
            message("success", `${product.productName} 상품을 등록하고 판매를 시작했어요.`);
            load({ ...query, category: "ALL", saleStatus: "ALL", keyword: "", page: 0 });
            setKeyword("");
          }}
        />
      </div>
    </div>
  );
}
