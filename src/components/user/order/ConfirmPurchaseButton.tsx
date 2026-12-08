"use client";

import { useState, useTransition } from "react";

import { confirmPurchaseAction } from "@/actions/user/orderActions";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";

/** 구매확정 (확정 후에는 반품할 수 없다) */
export function ConfirmPurchaseButton({ orderId }: { orderId: string }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  return (
    <span className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!window.confirm("구매를 확정할까요? 확정 후에는 반품·교환을 신청할 수 없어요."))
            return;
          setError(null);
          startTransition(async () => {
            const done = await confirmPurchaseAction(orderId);
            if (!done.ok) setError(done.message);
          });
        }}
        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-primary-800 disabled:opacity-60"
      >
        <DashboardIcon name="checkCircle" size={15} />
        구매확정
      </button>
      {error && (
        <span role="alert" className="text-[11px] text-danger">
          {error}
        </span>
      )}
    </span>
  );
}
