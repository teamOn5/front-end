"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { cancelOrderAction } from "@/actions/user/orderActions";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { orderRoutes } from "@/config/user/orderNavigation";
import { formatWon } from "@/lib/money";
import { CANCEL_REASONS, type MyOrderDetail } from "@/service/order/my/myOrderPort";

import { OrderPaymentSummary } from "./OrderPaymentSummary";
import { OrderCard } from "./orderUi";

/** 취소 및 환불 사유 작성 + 환불 예정 명세서 */
export function CancelOrderForm({
  order,
  cancelable,
}: {
  order: MyOrderDetail;
  cancelable: boolean;
}) {
  const router = useRouter();
  const [reason, setReason] = useState<string>(CANCEL_REASONS[0]);
  const [detail, setDetail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const unpaid = order.status === "CREATED";
  const refund = unpaid ? 0 : order.finalPaymentAmount - order.totalRefundedAmount;
  const card = order.payment?.cardLabel ?? order.payment?.method ?? "원 결제수단";

  const submit = () => {
    if (!cancelable) return;
    const question = unpaid
      ? "결제 전 주문을 취소할까요?"
      : `${formatWon(refund)} 결제를 취소하고 환불을 접수할까요?`;
    if (!window.confirm(question)) return;
    setError(null);
    startTransition(async () => {
      const done = await cancelOrderAction(order.orderId, reason, detail);
      if (!done.ok) {
        setError(done.message);
        return;
      }
      router.push(orderRoutes.detail(order.orderId));
    });
  };

  return (
    <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
      <OrderCard className="px-6 py-7 sm:px-10">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2.5 text-lg text-neutral">
            <span className="flex size-9 items-center justify-center rounded-lg bg-surface">
              <DashboardIcon name="edit" size={17} />
            </span>
            취소 및 환불 사유 작성
          </h2>
          <span className="text-[11px] text-danger">* 필수 입력 항목</span>
        </div>

        <label className="mt-7 block">
          <span className="text-sm font-medium text-neutral">
            취소 사유 분류 선택 <span className="text-danger">*</span>
          </span>
          <span className="relative mt-3 block">
            <select
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              disabled={!cancelable}
              className="h-12 w-full appearance-none rounded-xl bg-surface px-4 text-sm text-neutral outline-none focus:ring-2 focus:ring-secondary-300"
            >
              {CANCEL_REASONS.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
            <DashboardIcon
              name="chevronDown"
              size={16}
              className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2"
            />
          </span>
        </label>

        <label className="mt-7 block">
          <span className="flex justify-between text-sm font-medium text-neutral">
            상세 사유 기재 (선택)
            <span className="font-mono text-xs font-normal text-neutral-500">
              {detail.length} / 200자
            </span>
          </span>
          <textarea
            value={detail}
            maxLength={200}
            disabled={!cancelable}
            onChange={(event) => setDetail(event.target.value)}
            placeholder="취소 사유를 간략히 입력해 주시면 서비스 품질 개선에 큰 도움이 됩니다. (200자 이내)"
            className="mt-3 h-32 w-full resize-none rounded-xl bg-surface px-4 py-3.5 text-sm outline-none placeholder:text-neutral-500 focus:ring-2 focus:ring-secondary-300"
          />
        </label>

        <fieldset className="mt-7">
          <legend className="text-sm font-medium text-neutral">
            환불 수단 선택 <span className="text-danger">*</span>
          </legend>
          <label className="mt-3 flex gap-3 rounded-xl bg-surface px-4 py-4">
            <input type="radio" checked readOnly className="mt-1 size-4 accent-primary" />
            <span className="text-sm text-neutral">
              원 결제수단 승인 취소
              <span className="mt-1 block">{card}</span>
              <span className="mt-1 block text-xs text-neutral-500">
                영업일 기준 3~5일 내 카드사 한도 복원
              </span>
            </span>
          </label>
        </fieldset>

        <p className="mt-7 flex gap-3 rounded-xl bg-accent-soft px-4 py-4 text-xs leading-5 text-neutral-700">
          <DashboardIcon name="truck" size={17} className="shrink-0 text-secondary" />
          <span>
            <b className="block text-sm font-medium text-neutral">회수 배송비 면제 안내</b>
            현재 주문은 <b>[결제 완료]</b> 상태로, 판매자 물류센터에서 송장이 아직 인쇄되지 않아
            별도의 반품 회수비 없이 즉시 무료 취소 승인됩니다.
          </span>
        </p>
      </OrderCard>

      <OrderCard className="px-6 py-7 sm:px-10">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2.5 text-lg text-neutral">
            <span className="flex size-9 items-center justify-center rounded-lg bg-surface">
              <DashboardIcon name="fileText" size={17} />
            </span>
            최종 결제 및 환불 예정 명세서
          </h2>
          <span className="rounded-full bg-accent-soft px-2.5 py-1 font-mono text-[11px] text-secondary">
            CALC-SYNC-OK
          </span>
        </div>
        <div className="mt-6">
          <OrderPaymentSummary order={order} compact />
        </div>
        <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl bg-primary px-6 py-6 text-white">
          <span>
            <span className="block text-lg">최종 환불 예정 금액</span>
            <span className="text-[11px] text-white/60">카드 승인 취소 기준</span>
          </span>
          <span className="text-[28px] font-bold">{formatWon(refund)}</span>
        </div>
        <dl className="mt-5 flex flex-col gap-2 rounded-xl bg-surface px-5 py-4 text-xs">
          <div className="flex justify-between gap-2">
            <dt className="text-neutral-700">환불 처리 방식</dt>
            <dd className="text-right text-neutral">{card} 승인 취소</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-neutral-700">예상 소요 시점</dt>
            <dd className="text-right text-neutral">영업일 기준 2~3일 내 카드사 반영</dd>
          </div>
        </dl>
        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-[#fde8e8] px-4 py-3 text-xs text-danger">
            {error}
          </p>
        )}
        {!cancelable && (
          <p className="mt-4 rounded-lg bg-[#fef3c7] px-4 py-3 text-xs text-[#b45309]">
            이미 발송되었거나 취소할 수 없는 주문이에요.{" "}
            <Link href={orderRoutes.return(order.orderId)} className="font-semibold underline">
              반품 신청하기
            </Link>
          </p>
        )}
        <button
          type="button"
          onClick={submit}
          disabled={pending || !cancelable}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-4 text-base text-white hover:bg-primary-800 disabled:opacity-50"
        >
          <DashboardIcon name="checkCircle" size={18} />
          {pending ? "접수하는 중…" : "결제 취소 및 환불 접수하기"}
        </button>
        <Link
          href={orderRoutes.detail(order.orderId)}
          className="mt-3 flex w-full items-center justify-center rounded-xl bg-surface py-3.5 text-sm text-neutral hover:bg-tertiary"
        >
          주문 상세 화면으로 돌아가기
        </Link>
      </OrderCard>
    </div>
  );
}
