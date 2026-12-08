import type { MyOrderDetail, MyOrderTab } from "@/service/order/my/myOrderPort";

/** 주문 카드 상태 배지 */
export const ORDER_TAB_BADGE: Record<
  Exclude<MyOrderTab, "ALL">,
  { label: string; tone: "danger" | "mint" | "muted" }
> = {
  CANCELED: { label: "주문 취소", tone: "danger" },
  PAID: { label: "주문 완료", tone: "muted" },
  IN_DELIVERY: { label: "배송 중", tone: "mint" },
  DELIVERED: { label: "배송 완료", tone: "muted" },
  COMPLETED: { label: "주문 확정", tone: "muted" },
};

/** 발송 전이고 결제 완료면 바로 취소할 수 있다 */
export function canCancel(order: MyOrderDetail) {
  return (
    order.status === "PAID" &&
    order.shops.every((shop) => shop.deliveryStatus === "READY_FOR_SHIPPING")
  );
}

/** 배송이 시작된 주문은 반품으로 */
export function canReturn(order: MyOrderDetail) {
  return (
    order.status === "PAID" &&
    order.shops.some(
      (shop) => shop.deliveryStatus === "IN_DELIVERY" || shop.deliveryStatus === "DELIVERED"
    )
  );
}

/** 결제완료 · 배송준비중 (취소가능) */
export function orderStatusLabel(order: MyOrderDetail) {
  switch (order.status) {
    case "CREATED":
      return "결제 대기";
    case "CANCEL_REQUESTED":
      return "취소 요청 · 환불 처리중";
    case "PARTIALLY_CANCELED":
      return "부분 취소 완료";
    case "CANCELED":
      return "주문 취소 · 환불 완료";
    case "COMPLETED":
      return "구매 확정";
  }
  if (canCancel(order)) return "결제완료 · 배송준비중 (취소가능)";
  if (order.shops.some((shop) => shop.deliveryStatus === "RETURN_REQUESTED"))
    return "반품 접수 · 회수 진행중";
  if (order.shops.some((shop) => shop.deliveryStatus === "IN_DELIVERY")) return "결제완료 · 배송중";
  return "결제완료 · 배송완료 (구매확정 대기)";
}
