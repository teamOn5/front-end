import type { AdminChipTone } from "@/components/admin/common/adminUi";
import type { ShopReviewStatus } from "@/service/admin/review/shopReviewPort";

/** 심사 상태 칩 색 */
export const SHOP_REVIEW_STATUS_TONE: Record<ShopReviewStatus, AdminChipTone> = {
  SUBMITTED: "muted",
  UNDER_REVIEW: "dark",
  SUPPLEMENT_REQUESTED: "warning",
  ON_HOLD: "yellow",
  APPROVED: "green",
  REJECTED: "danger",
};
