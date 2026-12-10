import { formatWon } from "@/lib/money";
import { formatDotTime } from "@/lib/user/mypageFormat";
import type { MyOrderDetail } from "@/service/order/my/myOrderPort";

import { paymentStatusLabel } from "./orderStatus";

/** 전체 주문 원 결제 내역 요약 (상세·취소 화면) */
export function OrderPaymentSummary({
  order,
  compact = false,
}: {
  order: MyOrderDetail;
  compact?: boolean;
}) {
  const discount = order.totalRegularAmount + order.totalDeliveryFee - order.finalPaymentAmount;
  const row = "flex justify-between gap-3 px-5";
  const payment = order.payment;
  const receipt = payment?.receiptUrl?.startsWith("https://") ? payment.receiptUrl : null;
  const info: [string, string][] = payment
    ? [
        ["결제 상태", paymentStatusLabel(payment, order.status)],
        ["결제 수단", payment.cardLabel ?? payment.method ?? "-"],
        ["승인 일시", payment.approvedAt ? formatDotTime(payment.approvedAt) : "-"],
        ...(payment.canceledAmount > 0
          ? [["환불 금액", formatWon(payment.canceledAmount)] as [string, string]]
          : []),
        ...(payment.failCode
          ? [["실패 사유", payment.failMessage || payment.failCode] as [string, string]]
          : []),
      ]
    : [["결제 상태", "결제 정보를 아직 확인할 수 없어요"]];
  return (
    <div className="overflow-hidden rounded-xl bg-surface">
      <p className="flex justify-between gap-3 border-b border-line-soft bg-surface px-5 py-3 text-sm text-neutral">
        전체 주문 원 결제 내역 요약
        <span className="text-[11px] text-neutral-500">총 {order.shops.length}개 입점몰 합산</span>
      </p>
      <dl
        className={
          compact ? "flex flex-col gap-2.5 py-4 text-xs" : "flex flex-col gap-4 py-6 text-sm"
        }
      >
        <div className={row}>
          <dt className="text-neutral-700">총 상품 정상금액 합계</dt>
          <dd className="font-mono text-neutral">{formatWon(order.totalRegularAmount)}</dd>
        </div>
        <div className={row}>
          <dt className="text-neutral-700">입점몰 쿠폰·프로모션 할인 총계</dt>
          <dd className="font-mono text-danger">-{formatWon(discount)}</dd>
        </div>
        <div className={row}>
          <dt className="text-neutral-700">총 배송비 합산 ({formatWon(order.totalDeliveryFee)})</dt>
          <dd className="font-mono text-neutral">+{formatWon(order.totalDeliveryFee)}</dd>
        </div>
        <div className={`${row} border-t border-line-soft bg-white/60 py-3`}>
          <dt className="text-neutral">주문 당시 최종 실 결제금액</dt>
          <dd className="font-mono font-semibold text-neutral">
            {formatWon(order.finalPaymentAmount)}
          </dd>
        </div>
      </dl>
      <dl className="flex flex-col gap-2.5 border-t border-line-soft py-4 text-xs">
        {info.map(([label, value]) => (
          <div key={label} className={row}>
            <dt className="text-neutral-700">{label}</dt>
            <dd className="text-right text-neutral">{value}</dd>
          </div>
        ))}
        {receipt && (
          <div className={row}>
            <dt className="text-neutral-700">영수증</dt>
            <dd>
              <a
                href={receipt}
                target="_blank"
                rel="noopener noreferrer"
                className="text-secondary underline"
              >
                영수증 보기
              </a>
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}
