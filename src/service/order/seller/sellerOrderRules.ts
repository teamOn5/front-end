import type { SellerChannel, SellerOrderRow, SellerOrderStage } from "./sellerOrderPort";

/** 주문 상태 + 배송 상태 → 화면 단계 */
export function sellerStageOf(row: SellerOrderRow): SellerOrderStage {
  if (row.orderStatus === "CANCELED" || row.deliveryStatus === "CANCELED") return "CANCELED";
  if (row.orderStatus === "CANCEL_REQUESTED" || row.deliveryStatus === "RETURN_REQUESTED")
    return "CLAIM";
  if (row.deliveryStatus === "IN_DELIVERY") return "IN_DELIVERY";
  if (row.deliveryStatus === "DELIVERED" || row.deliveryStatus === "RETURNED") return "DELIVERED";
  return row.confirmed || row.trackingNumber ? "PREPARING" : "PAID";
}

/** 유입 채널 (주문 상품의 구매 채널 중 하나라도 라이브/숏폼이면 그쪽) */
export function sellerChannelOf(row: SellerOrderRow): Exclude<SellerChannel, "ALL"> {
  if (row.items.some((item) => item.purchaseChannel === "LIVE")) return "LIVE";
  if (row.items.some((item) => item.purchaseChannel === "SHORTFORM")) return "SHORTFORM";
  return "STORE";
}

/** 010-9876-5432 → 010-****-5432 */
export function maskSellerPhone(phone: string | null | undefined) {
  if (!phone) return "-";
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 10 ? `${digits.slice(0, 3)}-****-${digits.slice(-4)}` : phone;
}

/** 정*우 */
export function maskName(name: string | null | undefined) {
  if (!name) return "-";
  if (name.length <= 1) return name;
  if (name.length === 2) return `${name[0]}*`;
  return `${name[0]}${"*".repeat(name.length - 2)}${name[name.length - 1]}`;
}

/** 송장 번호: '-' 제외 숫자 10~13자리 */
export function isValidTracking(value: string) {
  return /^\d{10,13}$/.test(value.replace(/-/g, ""));
}
