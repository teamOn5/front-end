import Link from "next/link";
import type { ReactNode } from "react";

import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { orderRoutes } from "@/config/user/orderNavigation";
import { formatDotTime } from "@/lib/user/mypageFormat";
import type { MyOrderDetail } from "@/service/order/my/myOrderPort";

import { CopyButton } from "./CopyButton";
import { OrderCard } from "./orderUi";
import { canCancel, canReturn, orderStatusLabel } from "./orderStatus";

function stamp(iso: string) {
  return `${formatDotTime(iso)}:${String(new Date(iso).getSeconds()).padStart(2, "0")}`;
}

/** 주문 상세·취소 화면 위 카드: 주문번호 / 상태 / 주문일시 · 결제수단 ........ [배송조회][주문 취소][문의하기] */
export function OrderHeaderCard({
  order,
  badgeFirst = false,
  extra,
}: {
  order: MyOrderDetail;
  /** 취소 화면: 상태 배지가 주문번호 위 */
  badgeFirst?: boolean;
  extra?: ReactNode;
}) {
  const shipped = order.shops.some((shop) =>
    ["IN_DELIVERY", "DELIVERED"].includes(shop.deliveryStatus)
  );
  const badge = (
    <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-[11px] text-white">
      <span className="size-1.5 rounded-full bg-accent" />
      {orderStatusLabel(order)}
    </span>
  );
  const payment = [order.payment?.cardLabel ?? order.payment?.method].filter(Boolean)[0];

  return (
    <OrderCard className="flex flex-col gap-5 bg-[radial-gradient(circle_at_100%_0%,#e6f7ee,transparent_35%)] px-6 py-8 sm:px-10 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex min-w-0 flex-col gap-3">
        {badgeFirst && badge}
        <h1 className="flex flex-wrap items-center gap-3 text-[34px] leading-tight font-bold text-neutral sm:text-[40px]">
          {order.orderNumber}
          <CopyButton value={order.orderNumber} label="주문번호 복사" className="bg-surface" />
        </h1>
        {!badgeFirst && badge}
        <p className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-neutral-700">
          <span className="flex items-center gap-1.5">
            <DashboardIcon name="calendar" size={15} className="text-secondary" />
            주문일시: <b className="font-mono font-medium text-neutral">{stamp(order.orderedAt)}</b>
          </span>
          {payment && (
            <span className="flex items-center gap-1.5">
              <DashboardIcon name="card" size={15} className="text-secondary" />
              결제수단: <span className="text-neutral">{payment}</span>
            </span>
          )}
        </p>
        {extra}
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <Link
          href={orderRoutes.delivery(order.orderId)}
          aria-disabled={!shipped && order.status !== "PAID"}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-3 text-sm text-white hover:bg-primary-800"
        >
          <DashboardIcon name="truck" size={16} />
          배송조회
        </Link>
        {canCancel(order) && (
          <Link
            href={orderRoutes.cancel(order.orderId)}
            className="rounded-lg bg-surface px-4 py-3 text-sm text-neutral-700 hover:bg-tertiary"
          >
            주문 취소
          </Link>
        )}
        {canReturn(order) && (
          <Link
            href={orderRoutes.return(order.orderId)}
            className="rounded-lg bg-surface px-4 py-3 text-sm text-neutral-700 hover:bg-tertiary"
          >
            반품 신청
          </Link>
        )}
        <Link
          href={orderRoutes.inquiry}
          className="inline-flex items-center gap-1.5 rounded-lg bg-surface px-4 py-3 text-sm text-neutral-700 hover:bg-tertiary"
        >
          <DashboardIcon name="chat" size={16} />
          문의하기
        </Link>
      </div>
    </OrderCard>
  );
}
