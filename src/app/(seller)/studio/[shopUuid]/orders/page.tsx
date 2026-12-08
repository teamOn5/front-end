import { connection } from "next/server";
import { Suspense } from "react";

import { DashboardSkeleton } from "@/components/seller/dashboard/DashboardSkeleton";
import { SellerOrderBoard } from "@/components/seller/orders/SellerOrderBoard";
import { ymdOf } from "@/components/seller/orders/sellerOrderUi";
import { getStudioContext } from "@/lib/seller/studioContext";
import { currentTime } from "@/lib/user/mypageFormat";
import { sellerOrderService } from "@/service/order/seller";
import type { SellerOrderQuery } from "@/service/order/seller/sellerOrderPort";

export const metadata = { title: "주문 현황 및 발주/배송 관리 | LIVE PICK" };

/** 주문 현황 및 발주/배송 관리 (오너·직원 공통) */
export default function Page({ params }: PageProps<"/studio/[shopUuid]/orders">) {
  return (
    <section className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Suspense fallback={<DashboardSkeleton />}>
        <OrdersContent params={params} />
      </Suspense>
    </section>
  );
}

async function OrdersContent({
  params,
}: {
  params: PageProps<"/studio/[shopUuid]/orders">["params"];
}) {
  const { shopUuid } = await params;
  const context = await getStudioContext(shopUuid);
  await connection();
  const now = currentTime();
  const query: SellerOrderQuery = {
    stage: "ALL",
    from: ymdOf(now - 90 * 86_400_000),
    to: ymdOf(now),
    keyword: "",
    channel: "ALL",
    courier: "",
    page: 0,
    size: 10,
  };
  const request = { shopUuid, accessToken: context.accessToken };
  const [page, counts] = await Promise.all([
    sellerOrderService().getOrders(request, query),
    sellerOrderService().getCounts(request),
  ]);

  if (!page.data || !counts.data) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-white/60 px-4 text-center">
        <p className="text-sm font-semibold text-neutral">주문 목록을 불러오지 못했어요</p>
        <p className="text-xs text-neutral-500">{page.message || counts.message}</p>
      </div>
    );
  }

  return (
    <SellerOrderBoard
      shopUuid={shopUuid}
      initial={{ page: page.data, counts: counts.data }}
      initialQuery={query}
      now={now}
    />
  );
}
