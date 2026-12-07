"use client";

import Image from "next/image";
import { useState } from "react";

import { StudioPagination, studioCardClass } from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import {
  PRODUCT_SALE_STATUS_LABEL,
  productCategoryLabel,
  type ProductList,
  type SellerProduct,
} from "@/service/product/manage/productManagePort";

type ProductTableProps = {
  list: ProductList;
  loading: boolean;
  onPageChange: (page: number) => void;
};

function won(value: number) {
  return `₩${value.toLocaleString("ko-KR")}`;
}

function PriceCell({ product }: { product: SellerProduct }) {
  const selling = product.salePrice ?? product.price;
  const rate = product.salePrice
    ? Math.round(((product.price - product.salePrice) / product.price) * 100)
    : 0;
  return (
    <div className="text-right">
      <p className="text-sm font-bold text-neutral">{won(selling)}</p>
      <p
        className={cn(
          "mt-0.5 text-[11px]",
          rate > 0 ? "font-semibold text-danger" : "text-neutral-400"
        )}
      >
        {rate > 0 ? `-${rate}%` : "정상가"}
      </p>
    </div>
  );
}

/** 등록 상품 목록 (체크, 썸네일, 상품명/관리코드, 카테고리, 판매가) */
export function ProductTable({ list, loading, onPageChange }: ProductTableProps) {
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const ids = list.content.map((item) => item.productId);
  const allChecked = ids.length > 0 && ids.every((id) => checked.has(id));

  const toggleAll = () => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (allChecked) ids.forEach((id) => next.delete(id));
      else ids.forEach((id) => next.add(id));
      return next;
    });
  };

  const toggle = (id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const from = list.totalElements === 0 ? 0 : list.page * list.size + 1;
  const to = list.page * list.size + list.content.length;

  return (
    <section
      className={cn(studioCardClass, "overflow-hidden")}
      aria-labelledby="product-list-title"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-4 sm:px-5">
        <h2
          id="product-list-title"
          className="flex items-center gap-2 text-[15px] font-semibold text-neutral"
        >
          등록 상품 목록
          <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] font-medium text-neutral-700">
            총 {list.totalElements.toLocaleString("ko-KR")}개
          </span>
        </h2>
        <p className="text-xs text-neutral-500">
          정렬 기준: <span className="font-semibold text-neutral">최신 등록순</span>
        </p>
      </div>

      <div
        className={cn("transition-opacity", loading && "pointer-events-none opacity-60")}
        aria-busy={loading}
      >
        <table className="w-full table-fixed text-left">
          <caption className="sr-only">등록 상품 목록</caption>
          <thead className="border-y border-line-soft bg-page/60 text-[11px] font-medium text-neutral-500">
            <tr>
              <th scope="col" className="w-11 py-3 pl-4 sm:w-12 sm:pl-5">
                <input
                  type="checkbox"
                  checked={allChecked}
                  onChange={toggleAll}
                  aria-label="이 쪽 상품 모두 선택"
                  className="size-4 accent-primary"
                />
              </th>
              <th scope="col" className="w-14 py-3 sm:w-20">
                썸네일
              </th>
              <th scope="col" className="py-3 pr-2">
                상품명 / 관리코드
              </th>
              <th scope="col" className="hidden w-28 py-3 sm:table-cell">
                카테고리
              </th>
              <th scope="col" className="w-24 py-3 pr-4 text-right sm:w-28 sm:pr-5">
                판매가
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {list.content.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-14 text-center text-sm text-neutral-500">
                  조건에 맞는 상품이 없어요.
                </td>
              </tr>
            ) : (
              list.content.map((product) => (
                <tr key={product.productId} className="align-middle">
                  <td className="py-3.5 pl-4 sm:pl-5">
                    <input
                      type="checkbox"
                      checked={checked.has(product.productId)}
                      onChange={() => toggle(product.productId)}
                      aria-label={`${product.productName} 선택`}
                      className="size-4 accent-primary"
                    />
                  </td>
                  <td className="py-3.5">
                    <div className="relative size-11 overflow-hidden rounded-md bg-surface sm:size-12">
                      {product.thumbnailUrl ? (
                        <Image
                          src={product.thumbnailUrl}
                          alt=""
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      ) : (
                        <span className="grid size-full place-items-center text-neutral-400">
                          <DashboardIcon name="image" size={16} />
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="min-w-0 py-3.5 pr-2">
                    <p className="line-clamp-2 text-[13px] font-semibold text-neutral">
                      {product.productName}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-[10px] text-neutral-400">
                      {product.sku}
                    </p>
                    <p className="mt-1 flex flex-wrap gap-1 sm:hidden">
                      <span className="rounded bg-surface px-1.5 py-0.5 text-[10px] text-neutral-700">
                        {productCategoryLabel(product.category)}
                      </span>
                      {product.saleStatus !== "ON_SALE" ? (
                        <span className="rounded bg-danger/10 px-1.5 py-0.5 text-[10px] text-danger">
                          {PRODUCT_SALE_STATUS_LABEL[product.saleStatus]}
                        </span>
                      ) : null}
                    </p>
                  </td>
                  <td className="hidden py-3.5 sm:table-cell">
                    <span className="inline-block rounded-md bg-surface px-2.5 py-1 text-[11px] text-neutral-700">
                      {productCategoryLabel(product.category)}
                    </span>
                    {product.saleStatus !== "ON_SALE" ? (
                      <span className="mt-1 block text-[10px] font-semibold text-danger">
                        {PRODUCT_SALE_STATUS_LABEL[product.saleStatus]}
                      </span>
                    ) : null}
                  </td>
                  <td className="py-3.5 pr-4 sm:pr-5">
                    <PriceCell product={product} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col items-center justify-between gap-3 border-t border-line-soft px-4 py-4 sm:flex-row sm:px-5">
        <p className="text-xs text-neutral-500">
          표시:{" "}
          <span className="font-semibold text-neutral">
            {from}-{to}
          </span>{" "}
          / 전체{" "}
          <span className="font-semibold text-neutral">
            {list.totalElements.toLocaleString("ko-KR")}
          </span>
          개 항목
        </p>
        <StudioPagination
          page={list.page}
          totalPages={list.totalPages}
          onChange={onPageChange}
          disabled={loading}
        />
      </div>
    </section>
  );
}
