import Image from "@/components/shared/media/AppImage";

import { studioInputClass } from "@/components/seller/common/studioUi";
import { cn } from "@/lib/cn";
import type {
  SellerChannel,
  SellerOrderRow,
  SellerOrderStage,
} from "@/service/order/seller/sellerOrderPort";
import { sellerStageOf } from "@/service/order/seller/sellerOrderRules";

export const CHANNEL_LABEL: Record<SellerChannel, string> = {
  ALL: "전체",
  LIVE: "라이브",
  SHORTFORM: "숏폼",
  STORE: "스토어",
};

const STAGE: Record<SellerOrderStage, { label: string; className: string }> = {
  PAID: { label: "결제완료", className: "bg-primary text-white" },
  PREPARING: { label: "배송준비", className: "bg-accent-soft text-secondary" },
  IN_DELIVERY: { label: "배송중", className: "bg-tertiary text-secondary" },
  DELIVERED: { label: "배송완료", className: "bg-surface text-neutral-700" },
  CLAIM: { label: "취소요청", className: "bg-danger/10 text-danger" },
  CANCELED: { label: "취소완료", className: "bg-surface text-neutral-500" },
};

export function stageLabel(row: SellerOrderRow) {
  const stage = sellerStageOf(row);
  if (stage === "CLAIM" && row.deliveryStatus === "RETURN_REQUESTED") return "반품요청";
  if (stage === "PAID") return row.confirmed ? "발주확인" : "신규주문";
  return STAGE[stage].label;
}

export function StageBadge({ row }: { row: SellerOrderRow }) {
  const stage = sellerStageOf(row);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap",
        STAGE[stage].className
      )}
    >
      <span className="size-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />
      {stageLabel(row)}
    </span>
  );
}

/** 대표 상품 + 외 N건 */
export function SellerProductCell({ row }: { row: SellerOrderRow }) {
  const first = row.items[0];
  if (!first) return <span className="text-xs text-neutral-500">-</span>;
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-surface">
        {first.imageUrl ? (
          <Image src={first.imageUrl} alt="" fill sizes="48px" className="object-cover" />
        ) : null}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-xs font-semibold text-neutral">
          {first.productName}
          {row.items.length > 1 ? (
            <span className="ml-1 font-normal text-neutral-500">외 {row.items.length - 1}건</span>
          ) : null}
        </span>
        <span className="mt-0.5 block truncate text-[11px] text-neutral-500">
          {first.optionName}
        </span>
        {first.sku ? (
          <span className="mt-0.5 block font-mono text-[10px] text-neutral-400">{first.sku}</span>
        ) : null}
      </span>
    </div>
  );
}

/** yyyy-MM-dd (KST) */
export function ymdOf(time: number) {
  return new Date(time + 9 * 3_600_000).toISOString().slice(0, 10);
}

/** 2025.10.31 16:42 */
export function shortTime(iso: string) {
  const date = new Date(new Date(iso).getTime() + 9 * 3_600_000).toISOString();
  return `${date.slice(0, 10).replaceAll("-", ".")} ${date.slice(11, 16)}`;
}

/** 판매자 입력칸 (높이·너비는 쓰는 곳에서) */
export const fieldClass = studioInputClass.replace("h-11 w-full ", "");
