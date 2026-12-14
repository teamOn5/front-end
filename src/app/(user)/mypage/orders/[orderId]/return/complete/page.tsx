import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { MypageMain, MypageSkeleton } from "@/components/user/mypage/common/mypageUi";
import { CopyButton } from "@/components/user/order/CopyButton";
import { OrderCard, Pill, ProductThumb } from "@/components/user/order/orderUi";
import { orderRoutes } from "@/config/user/orderNavigation";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/money";
import { formatDotTime } from "@/lib/user/mypageFormat";
import { requireUserViewer } from "@/lib/user/userViewer";
import { myOrderService } from "@/service/order/my";

export const metadata: Metadata = {
  title: "반품 접수 완료 | LIVE PICK",
};

const WEEK = ["일", "월", "화", "수", "목", "금", "토"];

/** 2025.05.21 (수) */
function dayLabel(ymd: string) {
  const date = new Date(`${ymd}T00:00:00+09:00`);
  const kst = new Date(date.getTime() + 9 * 3_600_000);
  return `${ymd.replaceAll("-", ".")} (${WEEK[kst.getUTCDay()]})`;
}

/** 반품 접수 완료 (/mypage/orders/{orderId}/return/complete?claimId=) */
export default function ReturnCompletePage({
  params,
  searchParams,
}: PageProps<"/mypage/orders/[orderId]/return/complete">) {
  return (
    <Suspense fallback={<MypageSkeleton />}>
      <CompleteContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function CompleteContent({
  params,
  searchParams,
}: Pick<PageProps<"/mypage/orders/[orderId]/return/complete">, "params" | "searchParams">) {
  const { orderId } = await params;
  const query = await searchParams;
  const claimId = typeof query.claimId === "string" ? query.claimId : "";
  const viewer = await requireUserViewer(orderRoutes.detail(orderId));
  const response = await myOrderService().getReturn(viewer, orderId, claimId);
  if (response.status === 404) notFound();
  const claim = response.data;

  if (!claim) {
    return (
      <MypageMain>
        <p className="text-sm text-danger">
          {response.message || "반품 접수 내역을 불러오지 못했어요."}
        </p>
      </MypageMain>
    );
  }

  const steps = ["1. 상품 & 사유", "2. 수거지 & 환불", "3. 접수 완료"];
  const timeline = [
    {
      no: "01",
      state: "접수 완료",
      title: "반품 신청 승인",
      body: claim.pickup
        ? "회수 송장 생성 및 택배사 기사 자동 배정 완료"
        : "판매자가 반품 요청을 확인합니다",
      at: formatDotTime(claim.requestedAt).slice(5),
      active: true,
    },
    {
      no: "02",
      state: "예정",
      title: "택배 기사 수거",
      body: "방문 수거지에서 패키지 회수 및 허브 이동 (1~2일)",
      at: claim.pickup
        ? `${claim.pickup.visitFrom.slice(5).replace("-", ".")} ~ ${claim.pickup.visitTo.slice(5).replace("-", ".")}`
        : "판매자 확인 후",
    },
    {
      no: "03",
      state: "대기",
      title: "입고 및 검품",
      body: "판매자 물류센터 도착 후 상품 상태 및 부속품 확인",
      at: "입고 당일 진행",
    },
    {
      no: "04",
      state: "최종",
      title: "환불 승인 완료",
      body: "왕복비 정산 후 원결제 수단 취소 승인",
      at: "검품 후 즉시",
    },
  ];

  return (
    <MypageMain>
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-xs tracking-wide text-secondary">
            CLAIM MANAGEMENT #{claim.claimNumber}
          </p>
          <h1 className="mt-1 text-[28px] font-normal text-neutral">반품/교환 접수 프로세스</h1>
        </div>
        <ol className="flex flex-wrap items-center gap-2 text-xs text-neutral-700">
          {steps.map((step, index) => (
            <li key={step} className="flex items-center gap-2">
              {index > 0 && <span className="h-px w-6 bg-line" aria-hidden="true" />}
              <span className="flex items-center gap-1.5">
                <span
                  className={cn(
                    "flex size-5 items-center justify-center rounded-full",
                    index < 2 ? "bg-accent-soft text-secondary" : "bg-primary text-white"
                  )}
                >
                  {index < 2 ? (
                    <DashboardIcon name="check" size={11} />
                  ) : (
                    <span className="text-[10px]">3</span>
                  )}
                </span>
                {step}
              </span>
            </li>
          ))}
        </ol>
      </header>

      <OrderCard className="mt-6 px-6 py-10 text-center sm:px-10">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-accent-soft text-secondary">
          <DashboardIcon name="checkCircle" size={26} />
        </span>
        <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-[11px] text-white">
          <span className="size-1.5 rounded-full bg-accent" />
          반품 회수 접수 확정
        </span>
        <h2 className="mt-3 text-2xl text-neutral">반품 신청이 정상적으로 접수되었습니다</h2>
        <p className="mx-auto mt-2 max-w-xl text-xs leading-5 break-keep text-neutral-700">
          {claim.pickup
            ? "지정하신 수거지로 CJ대한통운 전담 기사님이 영업일 기준 1~2일 이내에 방문하여 상품을 안전하게 회수할 예정입니다."
            : "판매자가 반품 요청을 확인한 뒤 승인하면 환불이 진행됩니다."}
        </p>
        <dl className="mx-auto mt-6 grid max-w-2xl gap-4 rounded-xl bg-surface px-6 py-5 sm:grid-cols-3">
          <div>
            <dt className="text-[11px] text-neutral-500">접수 번호</dt>
            <dd className="mt-1 font-mono text-xs text-neutral">{claim.claimNumber}</dd>
          </div>
          <div>
            <dt className="text-[11px] text-neutral-500">접수 일시</dt>
            <dd className="mt-1 font-mono text-xs text-neutral">
              {formatDotTime(claim.requestedAt)}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-neutral-500">신청 유형</dt>
            <dd className="mt-1 text-xs text-secondary">{claim.typeLabel}</dd>
          </div>
        </dl>
      </OrderCard>

      <OrderCard className="mt-6 px-6 py-7 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base text-neutral">
            <DashboardIcon name="box" size={17} />
            접수 상품 정보
          </h2>
          <span className="font-mono text-[11px] text-neutral-500">
            주문번호 {claim.orderNumber}
          </span>
        </div>
        <p className="mt-4 flex items-center justify-between rounded-lg bg-surface px-4 py-2.5 text-xs text-neutral">
          <span className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-secondary" />
            {claim.courierBundle}
          </span>
          <span className="rounded bg-white px-1.5 py-0.5 text-[10px] text-neutral-500">
            국내배송
          </span>
        </p>
        <div className="mt-3 flex gap-4 rounded-xl bg-surface p-4">
          <ProductThumb src={claim.item.imageUrl} alt={claim.item.productName} size={84}>
            {claim.item.sizeLabel && (
              <span className="absolute bottom-1 left-1 rounded bg-primary px-1.5 py-0.5 font-mono text-[10px] text-white">
                {claim.item.sizeLabel}
              </span>
            )}
          </ProductThumb>
          <div className="min-w-0 flex-1">
            <p className="flex justify-between gap-2 text-[11px] text-secondary">
              [{claim.item.brand}]
              <span className="rounded bg-white px-1.5 py-0.5 text-neutral-700">
                수량 {claim.item.quantity}개
              </span>
            </p>
            <p className="mt-1 text-sm font-semibold text-neutral">{claim.item.productName}</p>
            <p className="mt-1 text-[11px] text-neutral-500">선택옵션: {claim.item.optionName}</p>
            <p className="mt-3 flex items-end justify-between text-[11px] text-neutral-500">
              결제 당시 금액
              <span className="font-mono text-lg font-semibold text-neutral">
                {claim.item.paidAmount.toLocaleString("ko-KR")}{" "}
                <span className="text-xs font-normal">원</span>
              </span>
            </p>
          </div>
        </div>
        <div className="mt-3 rounded-xl bg-surface px-4 py-4">
          <p className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral">
            <span className="flex items-center gap-2">
              <span className="rounded bg-white px-1.5 py-0.5 text-[10px] text-neutral-700">
                {claim.buyerFault ? "구매자 귀책" : "판매자 귀책"}
              </span>
              {claim.reasonLabel}
            </span>
            {claim.returnFee > 0 ? (
              <span className="text-[11px] text-danger">
                반품 배송비 {formatPrice(claim.returnFee)} 부담 대상
              </span>
            ) : (
              <span className="text-[11px] text-secondary">반품 배송비 면제</span>
            )}
          </p>
          {claim.reasonDetail && (
            <p className="mt-3 rounded-lg bg-white px-4 py-3 text-[11px] text-neutral-700 italic">
              &quot;{claim.reasonDetail}&quot;
            </p>
          )}
        </div>
      </OrderCard>

      {claim.pickup && (
        <OrderCard className="mt-6 px-6 py-7 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base text-neutral">
              <DashboardIcon name="truck" size={17} />
              자동 수거 진행 안내
            </h2>
            <Pill tone="dark">기사 방문 예약완료</Pill>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-surface px-4 py-4">
              <p className="flex items-center gap-1.5 text-[11px] text-neutral-500">
                <DashboardIcon name="users" size={13} />
                회수 담당 택배사
              </p>
              <p className="mt-1 text-sm font-semibold text-neutral">{claim.pickup.courier}</p>
              <p className="mt-2 flex items-center justify-between text-[11px] text-neutral-500">
                예정 회수 송장:
                <span className="flex items-center gap-1 font-mono text-secondary">
                  {claim.pickup.trackingNumber}
                  <CopyButton
                    value={claim.pickup.trackingNumber}
                    label="회수 송장 복사"
                    className="size-6 bg-transparent shadow-none"
                  />
                </span>
              </p>
            </div>
            <div className="rounded-xl bg-surface px-4 py-4">
              <p className="flex items-center gap-1.5 text-[11px] text-neutral-500">
                <DashboardIcon name="clock" size={13} />
                예상 수거 방문 일정
              </p>
              <p className="mt-1 text-sm font-semibold text-neutral">
                {dayLabel(claim.pickup.visitFrom)} ~ {dayLabel(claim.pickup.visitTo).slice(5)} 중
                방문
              </p>
              <p className="mt-2 text-[11px] text-neutral-500">
                방문 1~2시간 전 기사님 푸시 알림 사전 발송
              </p>
            </div>
          </div>
          <div className="mt-3 rounded-xl bg-surface px-4 py-4">
            <p className="flex justify-between text-[10px] font-semibold tracking-wide text-secondary">
              PICKUP LOCATION
              <span className="rounded bg-white px-1.5 py-0.5 font-normal text-neutral-500">
                기본 배송지 수거
              </span>
            </p>
            <p className="mt-2 text-sm text-neutral">
              <b>{claim.pickup.receiverName}</b>{" "}
              <span className="font-mono text-xs text-neutral-700">
                {claim.pickup.receiverPhone}
              </span>
            </p>
            <p className="mt-1 text-xs text-neutral-700">{claim.pickup.address}</p>
            <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[11px] text-neutral-700">
              <DashboardIcon name="chat" size={13} />
              배송기사 요청사항: {claim.pickup.message}
            </p>
          </div>

          <h3 className="mt-7 flex items-center gap-2 text-sm text-neutral">
            <DashboardIcon name="listOrdered" size={15} />
            수거 전 포장 체크리스트
          </h3>
          <ol className="mt-3 flex flex-col gap-2">
            {[
              [
                "상품 태그(Tag) 및 비닐 폴리백 원상태 포장",
                "상품 택이 분실되거나 착용 흔적(세탁, 향수, 오염 등)이 발생한 경우 검품 시 환불이 거절될 수 있습니다.",
              ],
              [
                "택배 박스 밀봉 후 겉면에 '반품(CJ)' 수기 기재",
                "일반 택배물과 섞이지 않도록 박스 윗면에 매직으로 크게 메모해 두시면 기사님이 즉각 식별 가능합니다.",
              ],
              [
                "방문 전 당일 수거 알림 수신 확인",
                "수거 당일 기사님이 배정되면 앱 푸시 알림으로 실시간 픽업 예정 시간대가 통보됩니다.",
              ],
            ].map(([title, body], index) => (
              <li key={title} className="flex gap-3 rounded-xl bg-surface px-4 py-3.5">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary font-mono text-[10px] text-white">
                  {index + 1}
                </span>
                <span className="text-xs text-neutral">
                  {title}
                  <span className="mt-1 block text-[11px] text-neutral-500">{body}</span>
                </span>
              </li>
            ))}
          </ol>
        </OrderCard>
      )}

      <OrderCard className="mt-6 px-6 py-7 sm:px-8">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base text-neutral">향후 처리 프로세스</h2>
          <span className="text-[11px] text-secondary">평균 3~4영업일 소요 예상</span>
        </div>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {timeline.map((step) => (
            <li
              key={step.no}
              className={cn(
                "rounded-xl px-4 py-4",
                step.active ? "bg-accent-soft/50" : "bg-surface"
              )}
            >
              <p className="flex items-center justify-between">
                <span
                  className={cn(
                    "flex size-6 items-center justify-center rounded-full font-mono text-[10px]",
                    step.active ? "bg-primary text-white" : "bg-white text-neutral-700"
                  )}
                >
                  {step.no}
                </span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px]",
                    step.active ? "bg-primary text-white" : "text-neutral-500"
                  )}
                >
                  {step.state}
                </span>
              </p>
              <p className="mt-3 text-sm font-semibold text-neutral">{step.title}</p>
              <p className="mt-1 text-[11px] leading-4 text-neutral-500">{step.body}</p>
              <p className="mt-3 font-mono text-[11px] text-neutral">{step.at}</p>
            </li>
          ))}
        </ol>
      </OrderCard>

      <OrderCard className="mt-6 px-6 py-7 sm:px-8">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base text-neutral">환불 예정 내역</h2>
          <span className="text-[11px] text-neutral-500">차감 후 정산</span>
        </div>
        <dl className="mt-4 flex flex-col gap-2.5 text-xs">
          <div className="flex justify-between">
            <dt className="text-neutral-700">반품 신청 상품 원금</dt>
            <dd className="font-mono text-neutral">+{formatPrice(claim.refund.productAmount)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-neutral-700">라이브 쿠폰 회수</dt>
            <dd className="font-mono text-neutral-700">
              -{formatPrice(claim.refund.couponReclaim)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-neutral-700">구매 적립 포인트 회수</dt>
            <dd className="font-mono text-neutral-700">
              -{claim.refund.pointReclaim.toLocaleString("ko-KR")} P
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="flex items-center gap-1.5 text-neutral-700">
              반품 배송비 ({claim.buyerFault ? "고객부담" : "판매자 부담"})
              <span className="rounded bg-surface px-1.5 py-0.5 text-[10px]">편도</span>
            </dt>
            <dd className="font-mono text-danger">-{formatPrice(claim.refund.returnFee)}</dd>
          </div>
        </dl>
        {claim.refund.returnFee > 0 && (
          <p className="mt-3 rounded-lg bg-surface px-3 py-2 text-[11px] text-neutral-500">
            * 반품 배송비 {formatPrice(claim.refund.returnFee)}은 별도 입금 없이 환불 원금에서 자동
            차감됩니다.
          </p>
        )}
        <div className="mt-6 flex items-end justify-between gap-3">
          <span>
            <span className="block text-[11px] text-neutral-500">최종 환불 예정 금액</span>
            <span className="text-sm font-semibold text-neutral">{claim.refund.method}</span>
          </span>
          <span className="font-mono text-[34px] font-semibold text-neutral">
            {claim.refund.finalAmount.toLocaleString("ko-KR")}{" "}
            <span className="text-base font-normal">원</span>
          </span>
        </div>
        <dl className="mt-4 flex flex-col gap-1.5 rounded-xl bg-surface px-5 py-4 text-[11px]">
          <div className="flex justify-between gap-2">
            <dt className="text-neutral-700">원결제 수단:</dt>
            <dd className="text-right text-neutral">{claim.refund.methodDetail}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-neutral-700">취소 반영 시점:</dt>
            <dd className="text-right text-neutral">{claim.refund.timing}</dd>
          </div>
        </dl>
        <Link
          href={orderRoutes.detail(claim.orderId)}
          className="mt-6 flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary py-4 text-sm text-white hover:bg-primary-800"
        >
          주문 상세 내역 보기
          <DashboardIcon name="arrowRight" size={15} />
        </Link>
        <Link
          href="/products"
          className="mt-2 flex w-full items-center justify-center rounded-xl bg-surface py-3 text-xs text-neutral-700 hover:bg-tertiary"
        >
          쇼핑 계속하기
        </Link>
        <p className="mt-3 text-center text-[11px] text-neutral-500">
          기사 수거 전이라면 반품 신청을 취소할 수 있습니다
        </p>
      </OrderCard>
    </MypageMain>
  );
}
