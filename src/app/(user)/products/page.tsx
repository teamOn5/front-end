import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { ProductListBrowser } from "@/components/user/product/list/ProductListBrowser";
import {
  parseProductListParams,
  toProductListQuery,
} from "@/components/user/product/list/productListUrl";
import {
  MypageMain,
  MypagePageHeader,
  MypageSkeleton,
} from "@/components/user/mypage/common/mypageUi";
import { readSession } from "@/lib/session";
import { getCachedCategories } from "@/service/category";
import { productListService } from "@/service/product/list";

export const metadata: Metadata = {
  title: "상품 전체 | LIVE PICK",
};

/**
 * 상품 전체 목록 (/products?sort=&page=)
 * - product-service GET /api/v1/products (게이트웨이 공개 경로, 로그인 없이 볼 수 있다)
 * - 한 페이지 20개, 최신순 · 인기순
 */
export default function ProductListPage({ searchParams }: PageProps<"/products">) {
  return (
    <Suspense fallback={<MypageSkeleton />}>
      <ProductListContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ProductListContent({ searchParams }: Pick<PageProps<"/products">, "searchParams">) {
  const state = parseProductListParams(await searchParams);
  await connection();
  const response = await productListService().getProducts(toProductListQuery(state));

  // 카테고리 조회는 로그인해야 해서 비로그인은 이름 없이 보여 준다
  const categoryName = state.category
    ? ((await getCachedCategories((await readSession())?.accessToken || null)).find(
        (item) => item.categoryUuid === state.category
      )?.name ?? "선택한 카테고리")
    : null;

  return (
    <MypageMain>
      <MypagePageHeader
        title="상품 전체"
        titleClassName="text-[26px] font-extrabold tracking-[-0.035em] text-primary sm:text-[30px] lg:text-[34px]"
        titleBadge={
          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-secondary">
            ALL PRODUCTS
          </span>
        }
        description="LIVE PICK 의 모든 상품을 한곳에서 둘러보세요."
      />
      {categoryName && (
        <p className="mb-4 text-sm text-neutral-700">
          <strong>{categoryName}</strong> 상품만 보는 중 ·{" "}
          <Link href="/products" className="underline">
            전체 보기
          </Link>
        </p>
      )}
      <ProductListBrowser
        state={state}
        result={response.data}
        errorMessage={response.data ? null : response.message || "상품 목록을 불러오지 못했어요."}
      />
    </MypageMain>
  );
}
