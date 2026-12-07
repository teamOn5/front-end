"use client";

import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import type { LowStockProduct } from "@/service/product/manage/productManagePort";

type LowStockPanelProps = {
  items: LowStockProduct[];
  restockingId: string | null;
  onRestock: (item: LowStockProduct) => void;
  onCreateOrderSheet: () => void;
};

/** 재고 임계치 경고 (안전재고 5개 미만) + 상품별 발주 버튼 */
export function LowStockPanel({
  items,
  restockingId,
  onRestock,
  onCreateOrderSheet,
}: LowStockPanelProps) {
  return (
    <section
      aria-labelledby="low-stock-title"
      className="rounded-2xl border border-danger/25 bg-gradient-to-br from-danger/[0.04] via-white to-amber-50/60 p-4 sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-danger/30 bg-white text-danger">
            <DashboardIcon name="alert" size={18} />
          </span>
          <div className="min-w-0">
            <h2
              id="low-stock-title"
              className="flex flex-wrap items-center gap-2 text-[15px] text-neutral"
            >
              재고 임계치 경고
              <span className="rounded-md bg-danger/10 px-1.5 py-0.5 text-[11px] font-semibold text-danger">
                총 {items.length}건
              </span>
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-neutral-500">
              설정된 안전재고 수준 이하로 하락하여 주문 유실 위험이 발생하고 있습니다.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCreateOrderSheet}
          disabled={items.length === 0}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-danger px-4 text-xs font-semibold text-white transition-colors hover:bg-danger/90 disabled:opacity-50"
        >
          <DashboardIcon name="fileText" size={15} />
          긴급 발주 요청서 생성
        </button>
      </div>

      {items.length === 0 ? (
        <p className="mt-4 rounded-xl bg-white/80 px-4 py-5 text-center text-xs text-neutral-500">
          안전재고 아래로 내려간 상품이 없어요.
        </p>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {items.map((item) => (
            <li
              key={item.productId}
              className="flex items-center justify-between gap-3 rounded-xl border border-danger/20 bg-white px-4 py-3.5"
            >
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-neutral">
                  {item.productName}
                </p>
                <p className="mt-0.5 text-[11px] text-danger">
                  현재 재고: <b>{item.totalStock}개</b> 남음
                </p>
              </div>
              <button
                type="button"
                onClick={() => onRestock(item)}
                disabled={restockingId !== null}
                className="shrink-0 rounded-md bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-neutral transition-colors hover:bg-tertiary disabled:opacity-50"
              >
                {restockingId === item.productId ? "요청 중…" : `+${item.suggestedQuantity}개 발주`}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
