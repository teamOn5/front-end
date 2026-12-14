"use client";

import { useEffect, useState, useTransition } from "react";

import {
  decideSellerReturnAction,
  loadSellerReturnAction,
} from "@/app/(seller)/studio/[shopUuid]/orders/actions";
import { formatPrice } from "@/lib/money";
import type { SellerReturn } from "@/service/order/seller/sellerOrderPort";

import { fieldClass } from "./sellerOrderUi";

/** 반품 요청이 들어온 주문의 상세: 사유 확인 → 승인 / 거절 */
export function SellerReturnPanel({
  shopUuid,
  orderShopId,
  onDecided,
}: {
  shopUuid: string;
  orderShopId: string;
  onDecided: (message: string) => void;
}) {
  const [claim, setClaim] = useState<SellerReturn | null>(null);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    let canceled = false;
    loadSellerReturnAction(shopUuid, orderShopId).then((result) => {
      if (canceled) return;
      if (result.ok) setClaim(result.data);
      else setError(result.message);
    });
    return () => {
      canceled = true;
    };
  }, [shopUuid, orderShopId]);

  const decide = (rejectReason: string | null) => {
    if (rejectReason === null && !window.confirm("반품을 승인하면 환불이 진행돼요. 승인할까요?")) {
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await decideSellerReturnAction(shopUuid, orderShopId, rejectReason);
      if (!result.ok) setError(result.message);
      else onDecided(rejectReason === null ? "반품을 승인했어요." : "반품을 거절했어요.");
    });
  };

  return (
    <div className="mb-4 rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-[11px]">
      <p className="font-semibold text-danger">반품 요청</p>
      {claim ? (
        <>
          <p className="mt-1 text-neutral">
            {claim.reasonLabel} · {claim.buyerFault ? "구매자 귀책" : "판매자 귀책"} · 반품 배송비{" "}
            {formatPrice(claim.returnFee)} ·{" "}
            {claim.pickupMethod === "SELF_SEND" ? "구매자 직접 발송" : "택배 수거"}
          </p>
          {claim.reasonDetail && <p className="mt-1 text-neutral-700">{claim.reasonDetail}</p>}
          {claim.driverMessage && (
            <p className="mt-1 text-neutral-500">전달사항: {claim.driverMessage}</p>
          )}
          {claim.status === "REQUESTED" ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {rejecting && (
                <input
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  maxLength={255}
                  aria-label="반품 거절 사유"
                  placeholder="거절 사유를 입력해 주세요"
                  className={`${fieldClass} h-8 min-w-0 flex-1 text-[11px]`}
                />
              )}
              <button
                type="button"
                disabled={pending}
                onClick={() => decide(null)}
                className="h-8 rounded-lg bg-primary px-3 font-semibold text-white disabled:opacity-60"
              >
                반품 승인
              </button>
              <button
                type="button"
                disabled={pending || (rejecting && !reason.trim())}
                onClick={() => (rejecting ? decide(reason) : setRejecting(true))}
                className="h-8 rounded-lg border border-line bg-white px-3 font-semibold text-danger disabled:opacity-60"
              >
                {rejecting ? "거절 확정" : "반품 거절"}
              </button>
            </div>
          ) : (
            <p className="mt-2 text-neutral-500">이미 처리한 반품이에요.</p>
          )}
        </>
      ) : (
        !error && <p className="mt-1 text-neutral-500">불러오는 중…</p>
      )}
      {error && (
        <p role="alert" className="mt-2 text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
