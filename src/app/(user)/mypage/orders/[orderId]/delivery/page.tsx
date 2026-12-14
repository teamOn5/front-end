import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import {
  MypageMain,
  MypagePageHeader,
  MypageSkeleton,
} from "@/components/user/mypage/common/mypageUi";
import { CopyButton } from "@/components/user/order/CopyButton";
import { DeliveryHistory, DeliveryRefreshButton } from "@/components/user/order/DeliveryHistory";
import { OrderCard, Pill } from "@/components/user/order/orderUi";
import { mypageRoutes } from "@/config/user/mypageNavigation";
import { orderRoutes } from "@/config/user/orderNavigation";
import { cn } from "@/lib/cn";
import { currentTime, formatDotTime } from "@/lib/user/mypageFormat";
import { requireUserViewer } from "@/lib/user/userViewer";
import { myOrderService } from "@/service/order/my";
import type { DeliveryStatus } from "@/service/order/my/myOrderPort";

export const metadata: Metadata = {
  title: "배송 상세 | LIVE PICK",
};

const STATUS_LABEL: Partial<Record<DeliveryStatus, string>> = {
  READY_FOR_SHIPPING: "배송 준비중 (PREPARING)",
  IN_DELIVERY: "배송중 (IN TRANSIT)",
  DELIVERED: "배송 완료 (DELIVERED)",
  RETURN_REQUESTED: "반품 회수중 (RETURNING)",
  BEFORE_PAYMENT: "결제 대기",
  RETURNED: "반품 완료",
  CANCELED: "취소",
};

/** 02.24 14:32 */
function shortStamp(iso: string | null) {
  if (!iso) return "-";
  return formatDotTime(iso).slice(5).replace(".", ".");
}

/** 배송 상세 (/mypage/orders/{orderId}/delivery?shop=). 배송 이력 API 는 백엔드에 없다 */
export default function OrderDeliveryPage({
  params,
  searchParams,
}: PageProps<"/mypage/orders/[orderId]/delivery">) {
  return (
    <Suspense fallback={<MypageSkeleton />}>
      <DeliveryContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function DeliveryContent({
  params,
  searchParams,
}: Pick<PageProps<"/mypage/orders/[orderId]/delivery">, "params" | "searchParams">) {
  const { orderId } = await params;
  const { shop } = await searchParams;
  const viewer = await requireUserViewer(orderRoutes.delivery(orderId));
  const response = await myOrderService().getDelivery(
    viewer,
    orderId,
    typeof shop === "string" ? shop : undefined
  );
  if (response.status === 404) notFound();
  await connection();
  const now = currentTime();
  const tracking = response.data;
  const syncedMinutes = tracking?.syncedAt
    ? Math.max(0, Math.round((now - new Date(tracking.syncedAt).getTime()) / 60_000))
    : null;

  return (
    <MypageMain>
      <MypagePageHeader
        crumbs={[
          { label: "마이페이지", href: mypageRoutes.home },
          { label: "주문 내역 관리", href: mypageRoutes.orders },
          { label: "배송 상세" },
        ]}
        title="주문 내역 배송 관리"
        description="해당 주문의 배송 내역을 관리합니다."
        actions={
          tracking?.fromOrderOnly ? undefined : (
            <Pill tone="muted" className="py-1.5 font-semibold tracking-wide text-secondary">
              <span className="size-1.5 rounded-full bg-secondary" />
              LIVE TELEMETRY ACTIVE
            </Pill>
          )
        }
      />

      {tracking?.shops && tracking.shops.length > 1 && (
        <nav aria-label="쇼핑몰별 배송" className="mb-4 flex flex-wrap gap-2">
          {tracking.shops.map((entry) => (
            <Link
              key={entry.orderShopId}
              href={`${orderRoutes.delivery(orderId)}?shop=${encodeURIComponent(entry.orderShopId)}`}
              aria-current={entry.orderShopId === tracking.orderShopId ? "page" : undefined}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs",
                entry.orderShopId === tracking.orderShopId
                  ? "bg-primary text-white"
                  : "bg-surface text-neutral-700"
              )}
            >
              {entry.shopName}
            </Link>
          ))}
        </nav>
      )}

      {!tracking ? (
        <p className="text-sm text-danger">
          {response.message || "배송 정보를 불러오지 못했어요."}
        </p>
      ) : (
        <>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <section className="flex flex-col rounded-2xl bg-primary px-6 py-6 text-white">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg">{tracking.fromOrderOnly ? "배송 현황" : "배송 추적"}</h2>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-[11px] font-semibold text-primary">
                  <span className="size-1.5 rounded-full bg-primary" />
                  {STATUS_LABEL[tracking.deliveryStatus] ?? tracking.deliveryStatus}
                </span>
              </div>
              <div className="mt-6 flex items-center gap-4 rounded-xl bg-white/5 px-4 py-4">
                <span className="flex size-11 items-center justify-center rounded-lg bg-white/10 text-accent">
                  <DashboardIcon name="truck" size={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] text-white/60">택배사 및 운송장 번호</p>
                  <p className="mt-1 font-mono text-sm">
                    {tracking.fromOrderOnly
                      ? "아직 조회할 수 없어요"
                      : `${tracking.courierCompany ?? "택배사 배정 전"} ${tracking.trackingNumber ?? ""}`}
                  </p>
                </div>
                {tracking.trackingNumber && (
                  <CopyButton
                    value={tracking.trackingNumber}
                    label="운송장 번호 복사"
                    className="bg-white/10 text-white"
                  />
                )}
              </div>
              <div className="mt-auto pt-16">
                <p className="flex justify-between text-[11px] text-white/60">
                  배송 진행률
                  <span className="font-mono text-white">{tracking.progressPercent}%</span>
                </p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${tracking.progressPercent}%` }}
                  />
                </div>
              </div>
            </section>

            <OrderCard className="px-6 py-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-lg text-neutral">
                  <DashboardIcon name="pin" size={18} />
                  배송지 및 수령인 정보
                </h2>
                {tracking.isDefaultAddress && <Pill tone="mint">대표(기본) 배송지</Pill>}
              </div>
              <div className="mt-5 grid gap-4 rounded-xl bg-surface p-4 sm:grid-cols-[minmax(0,1fr)_150px]">
                <div className="min-w-0">
                  <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6">
                    <div>
                      <p className="text-[11px] text-neutral-500">받는 분 (수령인)</p>
                      <p className="mt-1 text-xl text-neutral">{tracking.receiver?.name ?? "-"}</p>
                      <p className="font-mono text-xs text-neutral-700">
                        {tracking.receiver?.phone}
                      </p>
                    </div>
                    <div>
                      <p className="flex items-center gap-1.5 text-[11px] text-neutral-500">
                        배송 주소
                        <span className="rounded bg-accent-soft px-1.5 font-mono text-secondary">
                          [{tracking.receiver?.zipCode}]
                        </span>
                      </p>
                      <p className="mt-1 text-sm font-medium break-keep text-neutral">
                        {tracking.receiver?.address}
                      </p>
                      <p className="text-xs text-neutral-700">{tracking.receiver?.addressDetail}</p>
                    </div>
                  </div>
                  {tracking.deliveryRequest && (
                    <div className="mt-4 rounded-lg bg-white px-4 py-3">
                      <p className="text-[11px] text-neutral-500">배송 요청 메시지</p>
                      <p className="mt-1 text-sm text-neutral">
                        &quot;{tracking.deliveryRequest}&quot;
                      </p>
                    </div>
                  )}
                </div>
                <div
                  aria-hidden="true"
                  className="hidden rounded-lg bg-[linear-gradient(135deg,#dbeee3_25%,#cfe6f4_25%,#cfe6f4_50%,#dbeee3_50%,#dbeee3_75%,#cfe6f4_75%)] bg-[length:24px_24px] sm:flex sm:items-center sm:justify-center"
                >
                  <span className="rounded-full bg-white p-2 text-secondary shadow">
                    <DashboardIcon name="pin" size={18} />
                  </span>
                </div>
              </div>
              {tracking.deliveryStatus === "IN_DELIVERY" && (
                <p className="mt-4 flex items-start gap-2 rounded-xl bg-[#fde8e8] px-4 py-3 text-xs leading-5 text-danger">
                  <DashboardIcon name="alert" size={15} className="mt-0.5 shrink-0" />
                  배송지 변경 불가: 현재 상품이 &apos;배송 출발(이동중)&apos; 상태이므로 주소지
                  변경이 제한됩니다. 필요 시 담당 배송기사 또는 고객센터로 직접 요청하십시오.
                </p>
              )}
            </OrderCard>
          </div>

          <OrderCard className="mt-6 px-6 py-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary text-xl font-semibold text-white">
                  A
                </span>
                <div>
                  <h2 className="flex flex-wrap items-center gap-2 text-xl text-neutral">
                    실시간 배송 조회
                    {tracking.trackingNumber && (
                      <span className="rounded-md bg-surface px-2 py-0.5 font-mono text-xs text-neutral-700">
                        {tracking.courierCompany} {tracking.trackingNumber}
                      </span>
                    )}
                  </h2>
                  <p className="mt-1 text-xs text-neutral-500">
                    {tracking.fromOrderOnly
                      ? "주문의 배송 상태 기준이에요. 이동 이력은 아직 제공되지 않아요."
                      : "물류 터미널 API 실시간 텔레메트리 연동"}
                    {syncedMinutes !== null &&
                      ` (마지막 갱신: ${syncedMinutes === 0 ? "방금" : `${syncedMinutes}분`} 전)`}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {tracking.currentLocation && (
                  <Pill tone="mint" className="py-2 text-xs">
                    <DashboardIcon name="pin" size={13} />
                    {tracking.currentLocation}
                  </Pill>
                )}
                <DeliveryRefreshButton />
              </div>
            </div>

            <ol
              className={cn(
                "relative mt-10 grid gap-2",
                tracking.steps.length === 4 ? "grid-cols-4" : "grid-cols-5"
              )}
            >
              {tracking.steps.map((step, index) => (
                <li key={step.label} className="relative flex flex-col items-center text-center">
                  {index > 0 && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute top-4 right-1/2 h-1 w-full -translate-y-1/2 sm:top-5",
                        step.state === "TODO" ? "bg-line-soft" : "bg-primary"
                      )}
                    />
                  )}
                  <span
                    className={cn(
                      "relative z-10 flex size-8 items-center justify-center rounded-full sm:size-10",
                      step.state === "DONE" && "bg-primary text-white",
                      step.state === "CURRENT" && "bg-secondary text-white ring-4 ring-accent-soft",
                      step.state === "TODO" && "bg-surface text-neutral-400"
                    )}
                  >
                    <DashboardIcon
                      name={
                        step.state === "DONE"
                          ? "check"
                          : step.state === "CURRENT"
                            ? "truck"
                            : "store"
                      }
                      size={17}
                    />
                  </span>
                  <span
                    className={cn(
                      "mt-3 text-[9px] tracking-wide sm:text-[10px]",
                      step.state === "CURRENT"
                        ? "rounded bg-accent-soft px-2 py-0.5 text-secondary"
                        : "text-neutral-500"
                    )}
                  >
                    {step.label}
                  </span>
                  <span
                    className={cn(
                      "mt-1 text-xs break-keep sm:text-lg",
                      step.state === "TODO" ? "text-neutral-400" : "text-neutral"
                    )}
                  >
                    {step.title}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 font-mono text-[9px] sm:text-[11px]",
                      step.state === "CURRENT" ? "text-secondary" : "text-neutral-500"
                    )}
                  >
                    {step.at ? shortStamp(step.at) : ""}
                    {step.place ? (step.at ? ` (${step.place})` : step.place) : ""}
                  </span>
                </li>
              ))}
            </ol>

            {!tracking.fromOrderOnly && <DeliveryHistory tracking={tracking} />}
          </OrderCard>
        </>
      )}
    </MypageMain>
  );
}
