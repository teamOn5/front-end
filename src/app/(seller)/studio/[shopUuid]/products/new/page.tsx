import { Suspense } from "react";

import { DashboardSkeleton } from "@/components/seller/dashboard/DashboardSkeleton";
import { ProductRegisterForm } from "@/components/seller/products/ProductRegisterForm";
import { getStudioContext } from "@/lib/seller/studioContext";

export const metadata = { title: "신규 상품 등록 | LIVE PICK" };

/** 신규 상품 등록 (오너·직원 공통) */
export default function Page({ params }: PageProps<"/studio/[shopUuid]/products/new">) {
  return (
    <section className="px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      <Suspense fallback={<DashboardSkeleton />}>
        <RegisterContent params={params} />
      </Suspense>
    </section>
  );
}

async function RegisterContent({
  params,
}: {
  params: PageProps<"/studio/[shopUuid]/products/new">["params"];
}) {
  const { shopUuid } = await params;
  // 내 쇼핑몰인지 확인 (아니면 404)
  await getStudioContext(shopUuid);
  return <ProductRegisterForm shopUuid={shopUuid} />;
}
