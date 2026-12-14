import type { MypageIconName } from "@/components/user/mypage/common/MypageIcon";
import type {
  MyNotification,
  NotificationCategory,
} from "@/service/notification/my/myNotificationPort";

import { daysAgo, formatHourMinute, toIso } from "./mypageFormat";

/** 알림 탭 (알림 관리 화면 / 헤더 알림 창이 묶는 방식이 조금 다르다) */
export type NotificationTab = {
  key: string;
  label: string;
  /** null 이면 전체 */
  categories: NotificationCategory[] | null;
};

/** 알림 관리 (/mypage/notifications) */
export const NOTIFICATION_PAGE_TABS: NotificationTab[] = [
  { key: "all", label: "전체 알림", categories: null },
  { key: "order", label: "주문/배송", categories: ["ORDER", "PAYMENT", "DELIVERY"] },
  { key: "live", label: "라이브 시작", categories: ["LIVE"] },
  { key: "benefit", label: "쇼핑몰/혜택", categories: ["SHOP", "BENEFIT_COUPON"] },
  { key: "system", label: "시스템 공지", categories: ["INQUIRY", "SELLER"] },
];

/** 헤더 🔔 알림 창 */
export const NOTIFICATION_PANEL_TABS: NotificationTab[] = [
  { key: "all", label: "전체", categories: null },
  { key: "order", label: "주문/배송", categories: ["ORDER", "PAYMENT", "DELIVERY"] },
  { key: "liveCoupon", label: "라이브/쿠폰", categories: ["LIVE", "BENEFIT_COUPON"] },
  { key: "system", label: "시스템/공지", categories: ["SHOP", "INQUIRY", "SELLER"] },
];

export function inTab(tab: NotificationTab, item: MyNotification) {
  return !tab.categories || tab.categories.includes(item.category);
}

type Tone = "live" | "delivery" | "coupon" | "expiring" | "shop" | "gray";

/** 태그·아이콘 칸 색 */
export const NOTIFICATION_TONE: Record<Tone, { tag: string; box: string }> = {
  live: { tag: "bg-[#fde8e8] text-danger", box: "bg-[#fde8e8] text-danger" },
  delivery: { tag: "bg-[#e3edfd] text-[#2f6fdf]", box: "bg-[#e3edfd] text-[#2f6fdf]" },
  coupon: { tag: "bg-[#e0f2fe] text-[#0477b8]", box: "bg-[#e0f2fe] text-[#0477b8]" },
  expiring: { tag: "bg-[#fef3c7] text-[#b45309]", box: "bg-[#fef3c7] text-[#b45309]" },
  shop: { tag: "bg-accent-soft text-secondary", box: "bg-accent-soft text-secondary" },
  gray: { tag: "bg-surface text-neutral-700", box: "bg-surface text-neutral-700" },
};

export type NotificationLook = {
  /** 알림 관리 화면 태그 */
  label: string;
  /** 헤더 알림 창 태그 (더 짧게) */
  shortLabel: string;
  tone: Tone;
  icon: MypageIconName;
  /** 깜빡이는 빨간 점 (방송 중) */
  onAir?: boolean;
};

/** 알림 종류 → 태그 문구·색·아이콘 */
export function notificationLook(item: MyNotification): NotificationLook {
  const custom = typeof item.payload?.label === "string" ? item.payload.label : null;
  const look = baseLook(item);
  return custom ? { ...look, label: custom, shortLabel: custom } : look;
}

function baseLook({ notificationType: type, category }: MyNotification): NotificationLook {
  switch (type) {
    case "LIVE_STARTED":
      return {
        label: "라이브 시작 ON AIR",
        shortLabel: "LIVE ON-AIR",
        tone: "live",
        icon: "liveTv",
        onAir: true,
      };
    case "LIVE_START_SCHEDULED":
      return { label: "라이브 예정", shortLabel: "라이브 예정", tone: "shop", icon: "liveTv" };
    case "LIVE_CREATED":
    case "LIVE_UPDATED":
      return { label: "라이브 소식", shortLabel: "라이브 소식", tone: "shop", icon: "liveTv" };
    case "LIVE_CANCELED":
      return { label: "라이브 취소", shortLabel: "라이브 취소", tone: "gray", icon: "liveTv" };
    case "ORDER_DELIVERED":
      return { label: "배송 시작", shortLabel: "배송 출발", tone: "delivery", icon: "truck" };
    case "ORDER_CANCELED":
      return { label: "주문 취소", shortLabel: "주문 취소", tone: "gray", icon: "receipt" };
    case "PAYMENT_COMPLETED":
      return { label: "결제 완료", shortLabel: "결제 완료", tone: "delivery", icon: "card" };
    case "PAYMENT_CANCELED":
      return { label: "결제 취소", shortLabel: "결제 취소", tone: "gray", icon: "card" };
    case "COUPON_EXPIRING":
      return { label: "만료 임박", shortLabel: "만료 임박", tone: "expiring", icon: "clock" };
    case "INQUIRY_ANSWERED":
      return { label: "1:1 문의 답변", shortLabel: "문의 답변", tone: "gray", icon: "message" };
    case "INQUIRY_CREATED":
    case "INQUIRY_UPDATED":
      return { label: "1:1 문의", shortLabel: "문의", tone: "gray", icon: "message" };
  }
  switch (category) {
    case "DELIVERY":
      return { label: "배송 알림", shortLabel: "배송", tone: "delivery", icon: "truck" };
    case "ORDER":
    case "PAYMENT":
      return { label: "주문 알림", shortLabel: "주문", tone: "delivery", icon: "receipt" };
    case "LIVE":
      return { label: "라이브 소식", shortLabel: "라이브", tone: "shop", icon: "liveTv" };
    case "BENEFIT_COUPON":
      return { label: "쿠폰 지급", shortLabel: "쿠폰 지급", tone: "coupon", icon: "ticket" };
    case "SHOP":
      return { label: "쇼핑몰 소식", shortLabel: "쇼핑몰", tone: "shop", icon: "store" };
    case "SELLER":
      return { label: "정산/판매", shortLabel: "정산/판매", tone: "gray", icon: "receipt" };
    default:
      return { label: "공지", shortLabel: "공지", tone: "gray", icon: "bell" };
  }
}

/** 방금 전 / 35분 전 / 3시간 전 / 어제 18:00 / 2일 전 (02.18) */
export function notificationTimeLabel(iso: string, now: number) {
  const value = toIso(iso);
  if (!value) return "";
  const minutes = Math.floor((now - new Date(value).getTime()) / 60_000);
  const days = daysAgo(value, now) ?? 0;
  if (minutes < 1) return "방금 전";
  if (minutes < 60) return `${minutes}분 전`;
  if (days <= 0) return `${Math.floor(minutes / 60)}시간 전`;
  if (days === 1) return `어제 ${formatHourMinute(value)}`;
  const date = new Date(new Date(value).getTime() + 9 * 3_600_000);
  const mmdd = `${String(date.getUTCMonth() + 1).padStart(2, "0")}.${String(date.getUTCDate()).padStart(2, "0")}`;
  return `${days}일 전 (${mmdd})`;
}

/** 우리 화면 안의 주소만 따라간다 */
export function internalLink({ targetLink }: MyNotification) {
  return targetLink?.startsWith("/") && !targetLink.startsWith("//") ? targetLink : null;
}

/** payload 의 문자열 값 (모르는 키·타입이면 null) */
export function payloadText(item: MyNotification, key: string) {
  const value = item.payload?.[key];
  return typeof value === "string" && value.trim() ? value : null;
}
