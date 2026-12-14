import type { NoticeCategory } from "@/service/shop/notice/shopNoticePort";

/** 사용자 화면의 공지 분류 이름 (판매자 분류 → 디자인 이름) */
export const STOREFRONT_NOTICE_LABEL: Record<NoticeCategory, string> = {
  DELIVERY: "배송/교환",
  EVENT: "이벤트",
  PRODUCT: "상품 안내",
  SYSTEM: "서비스 안내",
  GENERAL: "일반",
};

/** 2025.02.26 */
export function noticeDate(iso: string | null) {
  if (!iso) return "";
  const date = new Date(iso);
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, "0")}.${String(date.getDate()).padStart(2, "0")}`;
}
