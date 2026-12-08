import { formatWon } from "@/lib/money";
import type { MyOrderDetail } from "@/service/order/my/myOrderPort";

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
    </div>
  );
}
