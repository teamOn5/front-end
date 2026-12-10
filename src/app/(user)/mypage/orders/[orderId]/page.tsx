import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { Breadcrumbs, MypageMain, MypageSkeleton } from "@/components/user/mypage/common/mypageUi";
import { OrderHeaderCard } from "@/components/user/order/OrderHeaderCard";
import { OrderPaymentSummary } from "@/components/user/order/OrderPaymentSummary";
import { OrderShopGroups } from "@/components/user/order/OrderShopGroups";
import { OrderCard } from "@/components/user/order/orderUi";
import { mypageRoutes } from "@/config/user/mypageNavigation";
import { orderRoutes } from "@/config/user/orderNavigation";
import { formatWon } from "@/lib/money";
import { requireUserViewer } from "@/lib/user/userViewer";
import { myOrderService } from "@/service/order/my";

export const metadata: Metadata = {
  title: "주문 상세 | LIVE PICK",
};

/** 주문 상세 (/mypage/orders/{orderId}). GET /api/v1/orders/{orderId} + 결제 조회 */
export default function OrderDetailPage({ params }: PageProps<"/mypage/orders/[orderId]">) {
  return (
    <Suspense fallback={<MypageSkeleton />}>
      <DetailContent params={params} />
    </Suspense>
  );
}

async function DetailContent({ params }: Pick<PageProps<"/mypage/orders/[orderId]">, "params">) {
  const { orderId } = await params;
  const viewer = await requireUserViewer(orderRoutes.detail(orderId));
  const response = await myOrderService().getOrder(viewer, orderId);
  if (response.status === 404) notFound();
  const order = response.data;

  return (
    <MypageMain>
      <Breadcrumbs
        items={[
          { label: "마이페이지", href: mypageRoutes.home },
          { label: "주문/결제 내역", href: mypageRoutes.orders },
          { label: "주문 상세" },
        ]}
      />
      {!order ? (
        <p className="mt-6 text-sm text-danger">
          {response.message || "주문을 불러오지 못했어요."}
        </p>
      ) : (
        <>
          <div className="mt-4">
            <OrderHeaderCard order={order} />
          </div>
          <OrderShopGroups order={order} />
          <OrderCard className="mt-10 px-6 py-8 sm:px-8">
            <h2 className="flex items-center gap-2 text-xl text-neutral">
              <DashboardIcon name="fileText" size={20} />
              결제 내역
            </h2>
            <div className="mt-6">
              <OrderPaymentSummary order={order} />
            </div>
            <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl bg-primary px-6 py-6 text-white">
              <span>
                <span className="block text-lg">최종 결제 금액</span>
                <span className="text-[11px] text-white/60">
                  {order.totalRefundedAmount > 0
                    ? `환불 ${formatWon(order.totalRefundedAmount)} 반영`
                    : order.paidAt
                      ? "카드 승인 기준"
                      : "결제되지 않은 금액"}
                </span>
              </span>
              <span className="text-[32px] font-bold">
                {formatWon(order.finalPaymentAmount - order.totalRefundedAmount)}
              </span>
            </div>
          </OrderCard>
        </>
      )}
    </MypageMain>
  );
}
