import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { ProductDetailContent } from "@/components/user/product/ProductDetailContent";
import { ProductGallery } from "@/components/user/product/ProductGallery";
import { ProductPurchasePanel } from "@/components/user/product/ProductPurchasePanel";
import { productDetailService } from "@/service/product/detail";
import {
  GUEST_PRODUCT_FAILED,
  GUEST_PRODUCT_MISSING,
} from "@/service/product/detail/productDetailPort";
import type { ProductCategory } from "@/service/product/manage/productManagePort";

const CATEGORY_EN: Record<ProductCategory, string> = {
  OUTER: "OUTERWEAR",
  TOP: "TOPS",
  BOTTOM: "BOTTOMS",
  ACC: "ACCESSORIES",
};

const SUB_EN: Record<string, string> = {
  "재킷/블레이저": "BLAZER",
  코트: "COAT",
  "패딩/점퍼": "PADDING",
  베스트: "VEST",
  니트: "KNIT",
  셔츠: "SHIRTS",
  티셔츠: "T-SHIRTS",
  스웨트셔츠: "SWEATSHIRTS",
  슬랙스: "SLACKS",
  데님: "DENIM",
  스커트: "SKIRT",
  팬츠: "PANTS",
  주얼리: "JEWELRY",
  가방: "BAG",
  모자: "CAP",
  "스카프/머플러": "MUFFLER",
};

/**
 * 사용자 상품 상세 (/products/{productId}) — 홈·검색 상품 카드가 이 주소로 온다.
 * 재고·판매 상태가 바로 보여야 해서 요청마다 불러온다 (<Suspense> 안에서).
 */
export default function ProductPage({ params }: PageProps<"/products/[productId]">) {
  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
      <Suspense fallback={<ProductSkeleton />}>
        <ProductContent params={params} />
      </Suspense>
    </div>
  );
}

async function ProductContent({ params }: Pick<PageProps<"/products/[productId]">, "params">) {
  const { productId } = await params;
  // 가짜 저장소가 지금 시각을 쓰므로 요청 때 그린다
  await connection();
  const response = await productDetailService().getProduct(productId);
  if (response.status === 404) notFound();
  const product = response.data;
  if (!product) {
    // 상품 상세는 비회원도 본다 (좋아요 · 채팅 · 라이브 · 장바구니 · 구매만 로그인). 401 이어도 로그인 창은 띄우지 않는다
    const message =
      response.code === GUEST_PRODUCT_MISSING
        ? "판매가 끝났거나 비공개된 상품이에요."
        : response.status === 401 || response.code === GUEST_PRODUCT_FAILED
          ? "상품 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요."
          : response.message || "상품 정보를 불러오지 못했어요.";
    return (
      <p className="rounded-2xl border border-dashed border-line bg-white/60 px-4 py-16 text-center text-sm text-neutral-500">
        {message}
      </p>
    );
  }

  return (
    <article>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-soft pb-4 text-[11px] font-medium tracking-wide">
        <nav aria-label="현재 위치">
          <ol className="flex flex-wrap items-center gap-2 text-neutral-500">
            <li>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-neutral hover:text-secondary"
              >
                <DashboardIcon name="arrowLeft" size={14} />
                LIVE PICK
              </Link>
            </li>
            {product.category ? (
              <>
                <li aria-hidden="true">/</li>
                <li>{CATEGORY_EN[product.category]}</li>
              </>
            ) : null}
            {product.subCategory ? (
              <>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="font-bold text-neutral">
                  {SUB_EN[product.subCategory] ?? product.subCategory}
                </li>
              </>
            ) : null}
          </ol>
        </nav>
        {product.productCode ? (
          <p className="flex items-center gap-1.5 font-mono text-neutral-700">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
            ART. #{product.productCode}
          </p>
        ) : null}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12">
        <ProductGallery
          productName={product.productName}
          imageUrl={product.mainImageUrl}
          edition="EDITION 01"
        />
        <ProductPurchasePanel product={product} />
      </div>

      <ProductDetailContent product={product} />
    </article>
  );
}

function ProductSkeleton() {
  return (
    <div className="grid animate-pulse grid-cols-1 gap-8 lg:grid-cols-2" aria-hidden="true">
      <div className="aspect-[4/5] rounded-3xl bg-surface" />
      <div className="flex flex-col gap-4">
        <div className="h-6 w-40 rounded bg-surface" />
        <div className="h-10 w-3/4 rounded bg-surface" />
        <div className="h-10 w-1/2 rounded bg-surface" />
        <div className="h-40 rounded-2xl bg-surface" />
      </div>
    </div>
  );
}
