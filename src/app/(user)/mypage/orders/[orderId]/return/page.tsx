import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Breadcrumbs, MypageMain, MypageSkeleton } from "@/components/user/mypage/common/mypageUi";
import { CancelOrderForm } from "@/components/user/order/CancelOrderForm";
import { OrderHeaderCard } from "@/components/user/order/OrderHeaderCard";
import { ReturnOrderForm } from "@/components/user/order/ReturnOrderForm";
import { canCancel } from "@/components/user/order/orderStatus";
import { mypageRoutes } from "@/config/user/mypageNavigation";
import { orderRoutes } from "@/config/user/orderNavigation";
import { apiMode } from "@/lib/apiMode";
import { requireUserViewer } from "@/lib/user/userViewer";
import { myOrderService } from "@/service/order/my";

export const metadata: Metadata = {
  title: "취소·반품 신청 | LIVE PICK",
};

/**
 * 주문 상세 및 결제취소·반품 신청 (/mypage/orders/{orderId}/return)
 * 반품 API 가 백엔드에 없어 임시 경로. 발송 전이면 결제 취소(완료 API)도 함께 보여 준다.
 */
export default function OrderReturnPage({ params }: PageProps<"/mypage/orders/[orderId]/return">) {
  return (
    <Suspense fallback={<MypageSkeleton />}>
      <ReturnContent params={params} />
    </Suspense>
  );
}

async function ReturnContent({
  params,
}: Pick<PageProps<"/mypage/orders/[orderId]/return">, "params">) {
  const { orderId } = await params;
  const viewer = await requireUserViewer(orderRoutes.return(orderId));
  const response = await myOrderService().getOrder(viewer, orderId);
  if (response.status === 404) notFound();
  const order = response.data;

  return (
    <MypageMain>
      <Breadcrumbs
        items={[
          { label: "마이페이지", href: mypageRoutes.home },
          { label: "주문/결제 내역", href: mypageRoutes.orders },
          { label: "주문 상세 및 결제취소·환불 신청" },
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
          {canCancel(order) && <CancelOrderForm order={order} cancelable />}
          {apiMode() === "api" && (
            <p role="status" className="mt-6 rounded-xl bg-surface px-5 py-4 text-sm text-danger">
              반품 신청은 아직 서비스 준비 중이라 접수되지 않아요.
            </p>
          )}
          <ReturnOrderForm order={order} />
        </>
      )}
    </MypageMain>
  );
}
