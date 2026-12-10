import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { MypageMain, MypageSkeleton } from "@/components/user/mypage/common/mypageUi";
import { CopyButton } from "@/components/user/order/CopyButton";
import {
  AmountRow,
  CheckoutResultBar,
  LiveReturnCard,
  OrderCard,
  Pill,
  Price,
  ProductThumb,
  signed,
} from "@/components/user/order/orderUi";
import { mypageRoutes } from "@/config/user/mypageNavigation";
import { orderRoutes } from "@/config/user/orderNavigation";
import { apiMode } from "@/lib/apiMode";
import { formatPrice } from "@/lib/money";
import { formatDotTime } from "@/lib/user/mypageFormat";
import { requireUserViewer } from "@/lib/user/userViewer";
import { myOrderService } from "@/service/order/my";
import { meProfileService } from "@/service/profile/me";

export const metadata: Metadata = {
  title: "주문 완료 | LIVE PICK",
};

/** 주문 완료 (/checkout/complete?orderId=). GET /api/v1/orders/{orderId} + 결제 조회 */
export default function CheckoutCompletePage({ searchParams }: PageProps<"/checkout/complete">) {
  return (
    <Suspense fallback={<MypageSkeleton />}>
      <CompleteContent searchParams={searchParams} />
    </Suspense>
  );
}

/** 2025. 05. 20 18:35:12 */
function stamp(iso: string | null | undefined) {
  if (!iso) return "-";
  const [date, time] = formatDotTime(iso).split(" ");
  const seconds = new Date(iso).getSeconds();
  return `${date.replaceAll(".", ". ")} ${time}:${String(seconds).padStart(2, "0")}`;
}

async function CompleteContent({
  searchParams,
}: Pick<PageProps<"/checkout/complete">, "searchParams">) {
  const params = await searchParams;
  const orderId = typeof params.orderId === "string" ? params.orderId : "";
  const viewer = await requireUserViewer(orderRoutes.orders);
  const [response, me] = await Promise.all([
    myOrderService().getOrder(viewer, orderId),
    meProfileService().getMe(viewer),
  ]);
  const order = response.data;

  if (!order) {
    return (
      <MypageMain>
        <OrderCard className="px-6 py-16 text-center">
          <p className="text-sm text-neutral-700">{response.message || "주문을 찾을 수 없어요."}</p>
          <Link
            href={orderRoutes.orders}
            className="mt-4 inline-block text-sm text-secondary underline"
          >
            주문 내역으로 가기
          </Link>
        </OrderCard>
      </MypageMain>
    );
  }

  const real = apiMode() === "api";
  const approved = order.payment?.status === "APPROVED";
  if (real && !approved) redirect(orderRoutes.detail(order.orderId));

  const items = order.shops.flatMap((shop) => shop.items);
  const live = items.find((item) => item.purchaseChannel === "LIVE" && item.contentId);
  // 영수증 메일 발송 기능은 백엔드에 없다
  const email = real ? null : me.data?.email;

  return (
    <MypageMain>
      <CheckoutResultBar
        tone="success"
        title="주문 완료"
        result="03 결제완료"
        icon={
          <span className="flex size-9 items-center justify-center rounded-full bg-accent-soft text-secondary">
            <DashboardIcon name="checkCircle" size={20} />
          </span>
        }
      />

      <OrderCard className="mt-8 bg-[radial-gradient(circle_at_100%_0%,#e6f7ee,transparent_45%),radial-gradient(circle_at_0%_100%,#e6f7ee,transparent_45%)] px-6 py-10 text-center sm:px-10">
        <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary text-white">
          <DashboardIcon name="checkDouble" size={30} />
        </span>
        <h2 className="mt-6 text-[28px] font-normal text-neutral">
          주문 및 결제가 성공적으로 완료되었습니다!
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 break-keep text-neutral-700">
          고객님의 주문이 정상 접수되었습니다.{" "}
          {email ? (
            <>
              <b className="font-medium text-primary">{email}</b>으로 주문 상세 내역 및 전자
              영수증이 발송되었습니다.
            </>
          ) : (
            "주문 상세 내역은 마이페이지에서 확인하실 수 있습니다."
          )}
        </p>
        <dl className="mx-auto mt-8 grid max-w-2xl gap-4 rounded-2xl bg-surface px-6 py-5 text-left sm:grid-cols-3">
          <div>
            <dt className="text-xs text-neutral-500">주문번호</dt>
            <dd className="mt-2 flex items-center gap-2 font-mono text-sm text-neutral">
              {order.orderNumber}
              <CopyButton value={order.orderNumber} label="주문번호 복사" />
            </dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-500">주문일시</dt>
            <dd className="mt-2 font-mono text-sm text-neutral">{stamp(order.orderedAt)}</dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-500">주문자</dt>
            <dd className="mt-2 flex items-center gap-2 text-sm text-neutral">
              {order.ordererName} 님 <Pill tone="mint">일반회원</Pill>
            </dd>
          </div>
        </dl>
      </OrderCard>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-6">
          <OrderCard className="px-6 py-7 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-lg text-neutral">
                <DashboardIcon name="box" size={19} />
                주문 상품 내역
              </h2>
              <Pill>총 {items.length}개 상품</Pill>
            </div>
            <div className="mt-6 flex flex-col gap-5">
              {order.shops.map((shop, index) => (
                <div key={shop.orderShopId} className="rounded-2xl bg-surface p-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="flex items-center gap-2.5 text-sm text-neutral">
                      <span className="flex size-6 items-center justify-center rounded-full bg-primary font-mono text-xs text-white">
                        {index + 1}
                      </span>
                      {shop.shopName}
                    </p>
                    {shop.deliveryFee === 0 ? (
                      <Pill tone="mint">무료배송</Pill>
                    ) : (
                      <Pill tone="white">배송비 +{formatPrice(shop.deliveryFee)}</Pill>
                    )}
                  </div>
                  {shop.items.map((item) => (
                    <div key={item.orderItemId} className="mt-4 flex gap-4 rounded-xl bg-white p-4">
                      <ProductThumb src={item.imageUrl} alt={item.productName} size={96} />
                      <div className="min-w-0 flex-1">
                        {item.purchaseChannel === "LIVE" ? (
                          <span className="rounded bg-primary px-1.5 py-0.5 text-[10px] text-white">
                            단독특가
                          </span>
                        ) : (
                          <span className="rounded bg-surface px-1.5 py-0.5 text-[10px] text-neutral-700">
                            정품부속
                          </span>
                        )}
                        <p className="mt-2 truncate text-sm text-neutral">{item.productName}</p>
                        <p className="mt-1 text-xs text-neutral-500">
                          옵션: {item.optionName} / 수량: {item.quantity}개
                        </p>
                        <p className="mt-3 flex items-end justify-between gap-2">
                          {item.regularUnitPrice > item.saleUnitPrice ? (
                            <span className="font-mono text-xs text-neutral-500 line-through">
                              {formatPrice(item.regularUnitPrice * item.quantity)}
                            </span>
                          ) : (
                            <span />
                          )}
                          <Price value={item.lineAmount} className="text-xl" />
                        </p>
                      </div>
                    </div>
                  ))}
                  {shop.discountAmount > 0 && (
                    <p className="mt-3 flex justify-between rounded-lg bg-white/60 px-4 py-2.5 text-xs text-neutral-700">
                      <span className="flex items-center gap-1.5">
                        <DashboardIcon name="tag" size={14} />
                        {shop.items.some((item) => item.purchaseChannel === "LIVE")
                          ? "라이브 방송 전용 쿠폰 할인"
                          : "스토어 쿠폰 할인"}
                      </span>
                      <span className="font-mono text-danger">
                        {signed(shop.discountAmount, "-")}
                      </span>
                    </p>
                  )}
                </div>
              ))}
            </div>
          </OrderCard>

          {order.receiver && (
            <OrderCard className="px-6 py-7 sm:px-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-lg text-neutral">
                  <DashboardIcon name="truck" size={19} />
                  배송지 정보
                </h2>
                <Pill>
                  <DashboardIcon name="store" size={12} />
                  기본 배송지
                </Pill>
              </div>
              <dl className="mt-6 flex flex-col gap-5 rounded-2xl bg-surface px-6 py-6 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-neutral-700">받는 분</dt>
                  <dd className="text-right text-neutral">
                    {order.receiver.name} ({order.receiver.phone})
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-neutral-700">배송 주소</dt>
                  <dd className="text-right text-neutral">
                    <span className="font-mono text-xs">[{order.receiver.zipCode}]</span>
                    <br />
                    {order.receiver.address}
                    {order.receiver.addressDetail && (
                      <span className="block text-xs text-neutral-500">
                        {order.receiver.addressDetail}
                      </span>
                    )}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-neutral-700">배송 요청사항</dt>
                  <dd className="text-right text-neutral">
                    {order.shops[0]?.deliveryRequest || "-"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-neutral-700">배송 현황</dt>
                  <dd className="flex items-center gap-1.5 text-secondary">
                    <span className="size-1.5 rounded-full bg-secondary" />
                    배송 준비 중 (스토어별 순차 발송)
                  </dd>
                </div>
              </dl>
            </OrderCard>
          )}

          <p className="flex items-center gap-2 rounded-2xl bg-surface px-6 py-4 text-sm text-neutral-700">
            <DashboardIcon name="info" size={16} />
            주문 내역은{" "}
            <Link
              href={orderRoutes.detail(order.orderId)}
              className="text-neutral underline-offset-2 hover:underline"
            >
              마이페이지 &gt; 주문/배송조회
            </Link>
            에서 언제든 확인 가능합니다.
          </p>
        </div>

        <OrderCard as="aside" className="px-6 py-7 sm:px-8">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg text-neutral">
              <DashboardIcon name="fileText" size={19} />
              결제 금액 요약
            </h2>
            <Pill tone="mint">
              {approved || order.status === "PAID" ? "결제 완료" : "결제 확인 중"}
            </Pill>
          </div>
          <div className="mt-6 flex flex-col gap-4">
            <AmountRow label="총 상품 금액" value={formatPrice(order.totalProductAmount)} />
            <AmountRow
              label="스토어 쿠폰 할인"
              value={signed(order.totalDiscountAmount, "-")}
              tone="danger"
            />
            <AmountRow label="총 배송비" value={signed(order.totalDeliveryFee, "+")} />
          </div>
          <div className="mt-6 flex items-center justify-between rounded-2xl bg-primary px-6 py-5 text-white">
            <span className="text-base">최종 결제 금액</span>
            <span className="text-2xl font-semibold">{formatPrice(order.finalPaymentAmount)}</span>
          </div>
          <dl className="mt-6 flex flex-col gap-3 rounded-2xl bg-surface px-5 py-5 text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-neutral-700">결제 수단</dt>
              <dd className="text-right text-neutral">{order.payment?.method ?? "토스페이먼츠"}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-neutral-700">카드 정보</dt>
              <dd className="text-right text-neutral">{order.payment?.cardLabel ?? "-"}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-neutral-700">승인 시각</dt>
              <dd className="font-mono text-neutral">
                {stamp(order.payment?.approvedAt ?? order.paidAt)}
              </dd>
            </div>
          </dl>
          <Link
            href={orderRoutes.detail(order.orderId)}
            className="mt-6 flex w-full items-center justify-center rounded-xl bg-surface py-3 text-sm text-neutral-700 hover:bg-tertiary"
          >
            주문 상세 보기
          </Link>
          <Link
            href={mypageRoutes.home}
            className="mt-2 block text-center text-xs text-neutral-500 hover:text-primary"
          >
            마이페이지로 이동
          </Link>
        </OrderCard>
      </div>

      {live && (
        <LiveReturnCard
          liveId={live.contentId!}
          title={live.contentTitle ?? live.productName}
          sub={order.shops.find((shop) => shop.items.includes(live))?.shopName ?? ""}
        />
      )}
    </MypageMain>
  );
}
