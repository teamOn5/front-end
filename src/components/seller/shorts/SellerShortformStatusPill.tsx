import { cn } from "@/lib/cn";
import {
  SELLER_SHORTFORM_STATUS_LABEL,
  type SellerShortformStatus,
} from "@/service/shortform/seller/sellerShortformPort";

/** 숏폼 상태 배지 (공개 · 숨김 · 업로드됨) */
export function SellerShortformStatusPill({ status }: { status: SellerShortformStatus }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-md border px-2 text-[11px] font-semibold whitespace-nowrap",
        status === "published" && "border-secondary/30 bg-tertiary text-secondary",
        status === "hidden" && "border-line bg-surface text-neutral-700",
        status === "uploaded" && "border-blue-200 bg-blue-50 text-blue-700"
      )}
    >
      {SELLER_SHORTFORM_STATUS_LABEL[status]}
    </span>
  );
}
