import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { MypageMain, MypageSkeleton } from "@/components/user/mypage/common/mypageUi";
import { CopyButton } from "@/components/user/order/CopyButton";
import { HoldCountdown } from "@/components/user/order/HoldCountdown";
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
import { paymentStatusLabel } from "@/components/user/order/orderStatus";
import { orderRoutes } from "@/config/user/orderNavigation";
import { apiMode } from "@/lib/apiMode";
import { formatPrice } from "@/lib/money";
import { currentTime, formatDotTime } from "@/lib/user/mypageFormat";
import { requireUserViewer } from "@/lib/user/userViewer";
import { myOrderService } from "@/service/order/my";
import { paymentService } from "@/service/payment";

export const metadata: Metadata = {
  title: "결제 실패 | LIVE PICK",
};

/** 결제 대기 유지 시간 */
const HOLD_MS = 24 * 60 * 60 * 1000;

/** api 모드: 결제 상태별 안내 (백엔드 규칙: 실패·만료는 주문 자동 취소, 대기는 15분) */
const STATE_COPY: Record<string, { title: string; body: string }> = {
  READY: {
    title: "결제가 완료되지 않았습니다",
    body: "결제 대기 시간 안에 결제되지 않으면 주문이 자동으로 취소됩니다.",
  },
  FAILED: {
    title: "결제 승인에 실패하였습니다",
    body: "이 주문은 자동으로 취소됩니다. 상품을 다시 주문해 주세요.",
  },
  EXPIRED: {
    title: "결제 시간이 만료되었습니다",
    body: "이 주문은 자동으로 취소됩니다. 상품을 다시 주문해 주세요.",
  },
  CANCELED: { title: "취소된 결제입니다", body: "주문 상세에서 처리 상태를 확인해 주세요." },
  UNKNOWN: {
    title: "결제 결과를 확인할 수 없습니다",
    body: "주문 내역에서 결제 상태를 확인해 주세요.",
  },
};

/** 토스 실패 코드 → 화면 문구 */
const FAIL_LABELS: Record<string, string> = {
  LIMIT_EXCEEDED: "카드 한도 초과",
  EXCEED_MAX_DAILY_PAYMENT_COUNT: "일일 결제 횟수 초과",
  INVALID_CARD_NUMBER: "카드 번호 오류",
  REJECT_CARD_COMPANY: "카드사 승인 거절",
  PAY_PROCESS_CANCELED: "사용자 결제 취소",
  PAY_PROCESS_ABORTED: "결제 진행 중단",
};

/** 결제 실패 (/checkout/fail?paymentId=). GET /api/v1/payments/{paymentId} + 주문 상세 */
export default function CheckoutFailPage({ searchParams }: PageProps<"/checkout/fail">) {
  return (
    <Suspense fallback={<MypageSkeleton />}>
      <FailContent searchParams={searchParams} />
    </Suspense>
  );
}

function stamp(iso: string | null | undefined) {
  if (!iso) return "-";
  const [date, time] = formatDotTime(iso).split(" ");
  return `${date.replaceAll(".", ". ")} ${time}:${String(new Date(iso).getSeconds()).padStart(2, "0")}`;
}

async function FailContent({ searchParams }: Pick<PageProps<"/checkout/fail">, "searchParams">) {
  const params = await searchParams;
  const paymentId = typeof params.paymentId === "string" ? params.paymentId : "";
  const viewer = await requireUserViewer(orderRoutes.cart);
  const payment = paymentId ? await paymentService().getPayment(viewer, paymentId) : null;
  // 승인됐거나 확인 중인 결제를 실패로 보여 주지 않는다
  if (payment?.data?.status === "APPROVED") {
    redirect(`/checkout/complete?orderId=${encodeURIComponent(payment.data.orderId)}`);
  }
  if (payment?.data?.status === "PROCESSING") redirect(orderRoutes.detail(payment.data.orderId));
  const order = payment?.data
    ? await myOrderService().getOrder(viewer, payment.data.orderId)
    : null;
  await connection();
  const now = currentTime();
  const detail = order?.data ?? null;
  const pay = payment?.data ?? null;
  const real = apiMode() === "api";
  const queryCode = typeof params.code === "string" ? params.code : "";
  const code = pay?.failCode ?? (real && FAIL_LABELS[queryCode] ? queryCode : "UNKNOWN");
  const reason = pay?.failMessage || FAIL_LABELS[code] || "결제 승인 실패";
  const copy = STATE_COPY[pay?.status ?? "UNKNOWN"] ?? STATE_COPY.UNKNOWN;
  const waiting = !real || pay?.status === "READY";
  const prepared =
    real && pay?.status === "READY" ? await paymentService().prepare(viewer, pay.orderId) : null;
  const expiresAt = prepared?.data?.expiresAt;
  const retryHref =
    real && pay?.status === "READY" ? orderRoutes.detail(pay.orderId) : orderRoutes.cart;
  const items = detail?.shops.flatMap((shop) => shop.items) ?? [];
  const live = items.find((item) => item.purchaseChannel === "LIVE" && item.contentId);
  const holdUntil = expiresAt
    ? new Date(expiresAt).getTime()
    : detail && !real
      ? new Date(detail.orderedAt).getTime() + HOLD_MS
      : now;

  return (
    <MypageMain>
      <CheckoutResultBar
        tone="danger"
        title="주문/결제 단계 안내"
        result="03 결제결과 (실패)"
        icon={
          <span className="flex size-9 items-center justify-center rounded-lg bg-surface text-primary">
            <DashboardIcon name="cart" size={19} />
          </span>
        }
      />

      <OrderCard className="mt-8 bg-[radial-gradient(circle_at_100%_0%,#fdeaea,transparent_40%)] px-6 py-10 text-center sm:px-10">
        <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-[#fde8e8] text-danger">
          <DashboardIcon name="alert" size={28} />
        </span>
        <h2 className="mt-6 text-[28px] font-normal text-neutral">
          {real ? copy.title : "결제 승인에 실패하였습니다"}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 break-keep text-neutral-700">
          {real ? (
            copy.body
          ) : (
            <>
              카드사(토스페이먼츠) 승인 거절 또는 일시적인 통신 오류로 결제가 완료되지 않았습니다.
              <br />
              주문하신 상품의 재고와 방송 전용 할인 쿠폰 혜택은 안전하게 유지되고 있습니다.
            </>
          )}
        </p>
        <dl className="mt-8 grid gap-4 rounded-2xl bg-surface px-6 py-5 text-left sm:grid-cols-4">
          <div>
            <dt className="text-xs text-neutral-500">주문번호</dt>
            <dd className="mt-2 flex items-center gap-2 font-mono text-sm text-neutral">
              {detail?.orderNumber ?? "-"}
              {detail && <CopyButton value={detail.orderNumber} label="주문번호 복사" />}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-500">{real ? "주문일시" : "시도일시"}</dt>
            <dd className="mt-2 font-mono text-sm text-neutral">{stamp(detail?.orderedAt)}</dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-500">실패 사유 (에러 코드)</dt>
            <dd className="mt-2 text-sm font-semibold text-danger">
              {real ? (
                code === "UNKNOWN" && !pay?.failMessage ? (
                  "-"
                ) : (
                  `[${reason}]`
                )
              ) : (
                <>
                  [{reason}] {payment && payment.status >= 400 ? `(${payment.status})` : "(402)"}
                </>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-500">주문자</dt>
            <dd className="mt-2 flex items-center gap-2 text-sm text-neutral">
              {detail?.ordererName ?? "-"} 님 <Pill>일반회원</Pill>
            </dd>
          </div>
        </dl>
      </OrderCard>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex min-w-0 flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg text-neutral">
              {waiting ? "결제 대기 상품 내역" : "주문 상품 내역"}{" "}
              <Pill>총 {items.length}개 상품</Pill>
            </h2>
            {waiting && (!real || expiresAt) && (
              <Pill className="py-1.5 text-xs">
                <DashboardIcon name="clock" size={13} />
                결제 대기 유효시간{" "}
                <b className="ml-1 font-semibold text-neutral">
                  <HoldCountdown until={holdUntil} initialNow={now} />
                </b>
              </Pill>
            )}
          </div>

          {detail?.shops.map((shop) => (
            <OrderCard key={shop.orderShopId} className="px-6 py-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-2 text-lg text-neutral">
                  <DashboardIcon name="store" size={18} />
                  {shop.shopName}
                </p>
                <span className="flex gap-2">
                  {shop.deliveryFee === 0 ? (
                    <Pill>무료배송</Pill>
                  ) : (
                    <Pill>배송비 {formatPrice(shop.deliveryFee)}</Pill>
                  )}
                  {shop.items.some((item) => item.purchaseChannel === "LIVE") && (
                    <Pill tone="mint">라이브 방송 특가</Pill>
                  )}
                </span>
              </div>
              {shop.items.map((item) => (
                <div key={item.orderItemId} className="mt-5 flex gap-4 rounded-xl bg-surface p-4">
                  <ProductThumb src={item.imageUrl} alt={item.productName} size={96}>
                    {item.purchaseChannel === "LIVE" && (
                      <span className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded-full bg-primary px-1.5 py-0.5 text-[10px] text-white">
                        <span className="size-1.5 rounded-full bg-accent" />
                        LIVE
                      </span>
                    )}
                  </ProductThumb>
                  <div className="min-w-0 flex-1">
                    {item.purchaseChannel === "LIVE" && (
                      <span className="rounded bg-primary px-1.5 py-0.5 text-[10px] text-white">
                        단독특가
                      </span>
                    )}
                    <p className="mt-1.5 truncate text-lg text-neutral">{item.productName}</p>
                    <p className="mt-1 text-xs text-neutral-500">
                      선택 옵션: {item.optionName} / 수량: {item.quantity}개
                    </p>
                    {item.couponDiscountAmount > 0 ? (
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-danger">
                        <DashboardIcon name="tag" size={13} />
                        라이브 방송 전용 쿠폰 할인 (-{formatPrice(item.couponDiscountAmount)} 적용
                        대기)
                      </p>
                    ) : (
                      <p className="mt-2 text-xs text-neutral-500">단독 배송 상품</p>
                    )}
                  </div>
                  <div className="text-right">
                    {item.regularUnitPrice > item.saleUnitPrice && (
                      <p className="font-mono text-xs text-neutral-500 line-through">
                        {formatPrice(item.regularUnitPrice * item.quantity)}
                      </p>
                    )}
                    <Price value={item.lineAmount} className="text-[22px]" />
                  </div>
                </div>
              ))}
            </OrderCard>
          ))}

          <OrderCard className="px-6 py-6">
            <h2 className="flex items-center gap-2 text-lg text-neutral">
              <DashboardIcon name="info" size={18} />
              결제 실패 시 해결 방법 안내
            </h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                {
                  icon: "card" as const,
                  title: "한도/잔액 확인",
                  body: "카드사 앱에서 일일/월간 결제 한도 및 계좌 잔액을 확인해 주세요.",
                },
                {
                  icon: "swap" as const,
                  title: "다른 수단 결제",
                  body: "네이버페이, 카카오페이 또는 타 신용카드로 손쉽게 변경 결제 가능합니다.",
                },
                {
                  icon: "shieldCheck" as const,
                  title: "본인 인증 확인",
                  body: "카드사 ISP/앱카드 인증 팝업이 차단되지 않았는지 브라우저 설정을 점검하세요.",
                },
              ].map((tip) => (
                <div key={tip.title} className="rounded-xl bg-surface px-4 py-4">
                  <p className="flex items-center gap-2 text-sm text-neutral">
                    <DashboardIcon name={tip.icon} size={15} />
                    {tip.title}
                  </p>
                  <p className="mt-2 text-xs leading-5 break-keep text-neutral-700">{tip.body}</p>
                </div>
              ))}
            </div>
          </OrderCard>

          <p className="flex items-start gap-3 rounded-2xl bg-surface px-6 py-5 text-xs leading-5 text-neutral-700">
            <DashboardIcon name="info" size={17} className="mt-0.5 shrink-0" />
            <span>
              <b className="text-neutral">결제 안전 안내:</b>{" "}
              {real
                ? "승인되지 않은 결제는 청구되지 않습니다. 결제 대기 시간은 주문 후 15분입니다."
                : "결제 승인 실패 건에 대해서는 어떠한 경우에도 고객님의 카드나 계좌에서 금액이 출금되지 않습니다. 방송 중 발급된 선착순 라이브 쿠폰은 결제창 종료 후 최대 30분 동안 주문 대기 상태로 유지되어 다른 결제 수단으로 안전하게 재결제하실 수 있습니다."}
            </span>
          </p>
        </div>

        <div className="flex flex-col gap-6">
          <OrderCard as="aside" className="px-6 py-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg text-neutral">결제 정보 요약</h2>
              <Pill tone="danger">승인 미완료</Pill>
            </div>
            <div className="mt-5 flex flex-col gap-3">
              <AmountRow
                label="총 상품 금액"
                value={formatPrice(detail?.totalProductAmount ?? 0)}
              />
              <AmountRow
                label="스토어 쿠폰 할인"
                value={signed(detail?.totalDiscountAmount ?? 0, "-")}
                tone="danger"
              />
              <AmountRow label="총 배송비" value={signed(detail?.totalDeliveryFee ?? 0, "+")} />
            </div>
            <div className="mt-5 flex items-center justify-between gap-2 rounded-xl bg-surface px-4 py-4">
              <span className="text-sm text-neutral">
                최종 결제 예정 금액
                <span className="mt-1 block text-[11px] text-neutral-500">
                  부가세 포함 / 방송 한정 혜택가
                </span>
              </span>
              <Price
                value={detail?.finalPaymentAmount ?? pay?.amount ?? 0}
                className="text-2xl text-danger"
                unitClassName="text-danger"
              />
            </div>
            <dl className="mt-5 flex flex-col gap-2.5 rounded-xl bg-surface px-4 py-4 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="flex items-center gap-1.5 text-neutral-700">
                  <DashboardIcon name="cash" size={13} />
                  승인 시도 수단
                </dt>
                <dd className="text-neutral">토스페이먼츠</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-neutral-700">시도 카드</dt>
                <dd className="text-neutral">
                  {real
                    ? (pay?.method ?? "-")
                    : pay?.method && pay.method !== "토스페이먼츠"
                      ? pay.method
                      : "현대카드 (일시불)"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-neutral-700">결제 상태</dt>
                <dd className="text-right font-mono text-danger">
                  {real
                    ? pay
                      ? paymentStatusLabel(pay)
                      : "확인 불가"
                    : `${code} (${pay?.status === "EXPIRED" ? "시간 만료" : "승인거절"})`}
                </dd>
              </div>
            </dl>
            <Link
              href={retryHref}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-semibold text-white hover:bg-primary-800"
            >
              <DashboardIcon name="refresh" size={16} />
              {!real
                ? "다시 결제하기 (수단 변경 / 재시도)"
                : pay?.status === "READY"
                  ? "주문 상세 확인"
                  : "장바구니에서 다시 주문"}
            </Link>
            <Link
              href={orderRoutes.cart}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-surface py-3.5 text-sm text-neutral-700 hover:bg-tertiary"
            >
              <DashboardIcon name="arrowLeft" size={15} />
              주문서로 돌아가기
            </Link>
            <p className="mt-4 flex items-center justify-center gap-3 text-xs text-neutral-700">
              <Link href={orderRoutes.cart} className="flex items-center gap-1 hover:text-primary">
                <DashboardIcon name="bag" size={13} />
                장바구니로 이동
              </Link>
              <span aria-hidden="true">•</span>
              <Link href="/products" className="flex items-center gap-1 hover:text-primary">
                <DashboardIcon name="store" size={13} />
                쇼핑 계속하기
              </Link>
            </p>
          </OrderCard>

          <OrderCard className="px-6 py-6">
            <h2 className="flex items-center gap-2 text-base text-neutral">
              <DashboardIcon name="phone" size={17} />
              결제 오류가 계속 발생하시나요?
            </h2>
            <p className="mt-3 text-xs leading-5 text-neutral-700">
              토스페이먼츠 전자결제 고객센터 (<b>1544-7772</b>) 또는 라이브픽 고객지원팀 (
              <b>1588-0000</b>)으로 문의하시면 즉시 승인 상태를 확인해 드립니다.
            </p>
            <div className="mt-4 flex items-center justify-between gap-2 text-xs">
              <span className="text-neutral-500">운영시간 평일 09:00 - 18:00</span>
              <Link
                href={orderRoutes.inquiry}
                className="flex items-center gap-1 font-medium text-neutral hover:text-primary"
              >
                1:1 실시간 상담
                <DashboardIcon name="arrowRight" size={14} />
              </Link>
            </div>
          </OrderCard>
        </div>
      </div>

      {live && (
        <LiveReturnCard
          liveId={live.contentId!}
          title={live.contentTitle ?? live.productName}
          sub={detail?.shops.find((shop) => shop.items.includes(live))?.shopName ?? ""}
        />
      )}
    </MypageMain>
  );
}
