import { Suspense } from "react";

import { DashboardSkeleton } from "@/components/seller/dashboard/DashboardSkeleton";
import { ProductManagement } from "@/components/seller/products/ProductManagement";
import { getStudioContext } from "@/lib/seller/studioContext";
import { productManageService } from "@/service/product/manage";
import type { ProductListQuery } from "@/service/product/manage/productManagePort";

export const metadata = { title: "상품 관리 & 등록 | LIVE PICK" };

const FIRST_QUERY: ProductListQuery = {
  category: "ALL",
  saleStatus: "ALL",
  keyword: "",
  page: 0,
  size: 10,
};

/** 상품 관리 & 등록 (오너·직원 공통) */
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

  if (!list.data || !summary.data) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-white/60 px-4 text-center">
        <p className="text-sm font-semibold text-neutral">상품 정보를 불러오지 못했어요</p>
        <p className="text-xs text-neutral-500">{list.message || summary.message}</p>
      </div>
    );
  }

  return (
    <ProductManagement
      shopUuid={shopUuid}
      initialList={list.data}
      initialQuery={FIRST_QUERY}
      initialSummary={summary.data}
    />
  );
}
