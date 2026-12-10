import { connection } from "next/server";
import { Suspense } from "react";

import { CouponManagement } from "@/components/seller/coupons/CouponManagement";
import { DashboardSkeleton } from "@/components/seller/dashboard/DashboardSkeleton";
import { getStudioContext } from "@/lib/seller/studioContext";
import { couponManageService } from "@/service/coupon/manage";

export const metadata = { title: "쿠폰 등록 및 관리 | LIVE PICK" };

/** 쿠폰 등록 및 관리 (오너·직원 공통) */
export default function Page({ params }: PageProps<"/studio/[shopUuid]/coupons">) {
  return (
    <section className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Suspense fallback={<DashboardSkeleton />}>
        <CouponsContent params={params} />
      </Suspense>
    </section>
  );
}

async function CouponsContent({
  params,
}: {
  params: PageProps<"/studio/[shopUuid]/coupons">["params"];
}) {
  const { shopUuid } = await params;
  // 로그인 확인(세션 읽기)이 먼저다. 가짜 응답이 지금 시각을 쓰기 때문
  const context = await getStudioContext(shopUuid);
  const coupons = await couponManageService().getCoupons(
    { shopUuid, accessToken: context.accessToken },
    0,
    100
  );
  await connection();

  if (!coupons.data) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-white/60 px-4 text-center">
        <p className="text-sm font-semibold text-neutral">쿠폰 목록을 불러오지 못했어요</p>
        <p className="text-xs text-neutral-500">{coupons.message}</p>
      </div>
    );
  }

  return (
    <CouponManagement
      shopUuid={shopUuid}
      initialCoupons={coupons.data.content}
      now={currentTime()}
      canDelete={context.shop.role === "OWNER"}
    />
  );
}

/** 지금 시각 (connection() 뒤에 불러서 요청마다 새 값) */
function currentTime() {
  return Date.now();
}
