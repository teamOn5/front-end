import type { ShopStatus } from "@/service/shop/shopPort";

/** 쇼핑몰 상태 배지 글자와 색 */
export const SHOP_STATUS_BADGE: Record<ShopStatus, { label: string; className: string }> = {
  ACTIVE: { label: "정상 운영중", className: "bg-owner text-primary" },
  PENDING: { label: "심사 대기", className: "bg-surface text-neutral-500" },
  // 휴업은 심사 대기(회색)와 구분되게 노랑
  INACTIVE: { label: "휴업", className: "bg-amber-100 text-amber-800" },
  SUSPENDED: { label: "운영 정지", className: "bg-danger/10 text-danger" },
};

/** mono-archive → MONO ARCHIVE (카드 이름 아래 영문 표기) */
export function shopUrlLabel(shopUrl: string) {
  return shopUrl.replace(/-/g, " ").toUpperCase();
}

/** 2025-02-10 → 2025.02.10 */
export function dotDate(date: string) {
  return date.slice(0, 10).replace(/-/g, ".");
}
