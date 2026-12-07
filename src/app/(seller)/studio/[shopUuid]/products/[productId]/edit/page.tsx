import { notFound } from "next/navigation";
import { Suspense } from "react";

import { DashboardSkeleton } from "@/components/seller/dashboard/DashboardSkeleton";
import { ProductEditForm } from "@/components/seller/products/ProductEditForm";
import type { ProductShippingInfo } from "@/components/seller/products/ProductEditSidebar";
import { sanitizeProductHtml } from "@/lib/product/productHtml";
import { getStudioContext } from "@/lib/seller/studioContext";
import { productManageService } from "@/service/product/manage";
import { shopSettingsService } from "@/service/shop/settings";

export const metadata = { title: "상품 정보 수정 | LIVE PICK" };

type EditPageProps = PageProps<"/studio/[shopUuid]/products/[productId]/edit">;

/** 상품 정보 수정 (오너·직원 공통) */
export default function Page({ params, searchParams }: EditPageProps) {
  return (
    <section className="px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      <Suspense fallback={<DashboardSkeleton />}>
        <EditContent params={params} searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

/** (임시) shop-service 에 아직 없는 배송 정보. 디자인 값 */
const LEAD_TIME = "오후 2시 이전 주문 시 당일출고";
const RETURN_FEE = 4000;

async function EditContent({
  params,
  searchParams,
}: Pick<EditPageProps, "params" | "searchParams">) {
  const { shopUuid, productId } = await params;
  const { created } = await searchParams;
  // 로그인 확인(세션 읽기)이 먼저다. 가짜 응답이 지금 시각을 쓰기 때문
  const context = await getStudioContext(shopUuid);
  const request = { shopUuid, accessToken: context.accessToken };
  const [product, settings] = await Promise.all([
    productManageService().getProduct(request, productId),
    shopSettingsService().getSettings(request),
  ]);
  if (product.status === 404 || !product.data) {
    if (product.status === 404) notFound();
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-white/60 px-4 text-center">
        <p className="text-sm font-semibold text-neutral">상품 정보를 불러오지 못했어요</p>
        <p className="text-xs text-neutral-500">{product.message}</p>
      </div>
    );
  }

  const shippingSettings = settings.data?.extras.shipping;
  const shipping: ProductShippingInfo = {
    courier: shippingSettings?.courier ? `${shippingSettings.courier} 특송` : "CJ대한통운 특송",
    feeLabel:
      !shippingSettings || shippingSettings.baseFee === 0
        ? "무료배송 (스토어 프로모션)"
        : `₩${shippingSettings.baseFee.toLocaleString("ko-KR")} (₩${shippingSettings.freeThreshold.toLocaleString("ko-KR")} 이상 무료)`,
    leadTime: LEAD_TIME,
    returnFee: RETURN_FEE,
  };

  return (
    <ProductEditForm
      shopUuid={shopUuid}
      role={context.shop.role}
      product={{ ...product.data, detailHtml: sanitizeProductHtml(product.data.detailHtml) }}
      shipping={shipping}
      created={created === "1"}
    />
  );
}
