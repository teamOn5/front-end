import { Suspense } from "react";

import { DashboardSkeleton } from "@/components/seller/dashboard/DashboardSkeleton";
import { ProductManagement } from "@/components/seller/products/ProductManagement";
import { getStudioContext } from "@/lib/seller/studioContext";
import { productManageService } from "@/service/product/manage";
import type {
  ProductList,
  ProductSummary,
  ProductListQuery,
} from "@/service/product/manage/productManagePort";

export const metadata = { title: "상품 및 가용 재고 관리 | LIVE PICK" };

const FIRST_QUERY: ProductListQuery = {
  category: "ALL",
  keyword: "",
  page: 0,
  size: 10,
};

const EMPTY_LIST: ProductList = {
  content: [],
  page: 0,
  size: 10,
  totalElements: 0,
  totalPages: 0,
  hasNext: false,
  categoryCounts: { ALL: 0, OUTER: 0, TOP: 0, BOTTOM: 0, ACC: 0 },
};

const EMPTY_SUMMARY: ProductSummary = {
  totalCount: 0,
  onSaleCount: 0,
  soldOutCount: 0,
  lowStockSkuCount: 0,
  totalStock: 0,
  availableRate: 0,
  todayOutbound: 0,
  todayInbound: 0,
  cutoffTime: "-",
};

/** 상품 및 가용 재고 관리 (오너·직원 공통) */
export default function Page({ params }: PageProps<"/studio/[shopUuid]/products">) {
  return (
    <section className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Suspense fallback={<DashboardSkeleton />}>
        <ProductsContent params={params} />
      </Suspense>
    </section>
  );
}

async function ProductsContent({
  params,
}: {
  params: PageProps<"/studio/[shopUuid]/products">["params"];
}) {
  const { shopUuid } = await params;
  // 로그인 확인(세션 읽기)이 먼저다. 가짜 응답이 지금 시각을 쓰기 때문
  const context = await getStudioContext(shopUuid);
  const request = { shopUuid, accessToken: context.accessToken };
  const service = productManageService();
  const list = await service.getProducts(request, FIRST_QUERY);
  const summary = await service.getSummary(request);

  const failed = !list.data || !summary.data;

  return (
    <div className="flex flex-col gap-5">
      {failed && (
        <p
          role="status"
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-[13px] text-amber-800"
        >
          상품 서버에서 목록을 받지 못해 0 개로 보여요. ({list.message || summary.message})
        </p>
      )}
      <ProductManagement
        shopUuid={shopUuid}
        initialList={list.data ?? EMPTY_LIST}
        initialQuery={FIRST_QUERY}
        initialSummary={summary.data ?? EMPTY_SUMMARY}
      />
    </div>
  );
}
