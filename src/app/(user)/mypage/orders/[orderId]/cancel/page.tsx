import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { Breadcrumbs, MypageMain, MypageSkeleton } from "@/components/user/mypage/common/mypageUi";
import { CancelOrderForm } from "@/components/user/order/CancelOrderForm";
import { OrderHeaderCard } from "@/components/user/order/OrderHeaderCard";
import { canCancel } from "@/components/user/order/orderStatus";
import { OrderCard } from "@/components/user/order/orderUi";
import { mypageRoutes } from "@/config/user/mypageNavigation";
import { orderRoutes } from "@/config/user/orderNavigation";
import { requireUserViewer } from "@/lib/user/userViewer";
import { myOrderService } from "@/service/order/my";

export const metadata: Metadata = {
  title: "결제 취소·환불 신청 | LIVE PICK",
};

/** 주문 상세 및 결제취소·환불 신청 (/mypage/orders/{orderId}/cancel). POST /api/v1/orders/{orderId}/cancel */
export default function OrderCancelPage({ params }: PageProps<"/mypage/orders/[orderId]/cancel">) {
  return (
    <Suspense fallback={<MypageSkeleton />}>
      <CancelContent params={params} />
    </Suspense>
  );
}

async function CancelContent({
  params,
}: Pick<PageProps<"/mypage/orders/[orderId]/cancel">, "params">) {
  const { orderId } = await params;
  const viewer = await requireUserViewer(orderRoutes.cancel(orderId));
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
          <div className="mt-6">
            <OrderHeaderCard order={order} badgeFirst />
          </div>
          <CancelOrderForm order={order} cancelable={canCancel(order)} />
          <OrderCard className="mt-6 px-6 py-8 sm:px-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2.5 text-lg text-neutral">
                <span className="flex size-9 items-center justify-center rounded-lg bg-surface">
                  <DashboardIcon name="shieldCheck" size={17} />
                </span>
                전자상거래 취소/반품/환불 정책 및 시스템 동기화 내역
              </h2>
              <span className="font-mono text-xs tracking-[0.15em] text-neutral-500">
                ENGINEERING PROTOCOL
              </span>
            </div>
            <div className="mt-6 rounded-xl bg-surface px-6 py-6">
              <p className="flex items-center gap-2 text-sm text-neutral">
                <DashboardIcon name="alert" size={15} />
                취소 규정 및 유의사항
              </p>
              <ul className="mt-4 flex list-disc flex-col gap-2 pl-5 text-xs leading-5 text-neutral-700 marker:text-primary">
                <li>
                  상품이 이미 발송(송장 번호 등록 및 택배사 인계 완료)된 경우, 단순 결제 취소가
                  불가하며 상품 수령 후 반품 절차(왕복 배송비 발생)로 전환됩니다.
                </li>
                <li>
                  복수 품목 주문 중 일부 상품만 부분 취소 시, 기존 적용된 주문단위 조건부 할인(예:
                  10만 원 이상 구매 시 1만 원 할인)의 조건 미달 여부에 따라 환불금액에서 추가 차감될
                  수 있습니다.
                </li>
                <li>
                  적립금/포인트를 사용하여 결제한 주문의 경우, 취소 승인 완료 시점에 동일한 포인트
                  계정으로 즉시 반환 적립됩니다.
                </li>
              </ul>
            </div>
          </OrderCard>
        </>
      )}
    </MypageMain>
  );
}
