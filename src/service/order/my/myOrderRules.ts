import type {
  DeliveryStatus,
  MyOrderCard,
  MyOrderList,
  MyOrderListItem,
  MyOrderQuery,
  MyOrderTab,
  OrderShop,
} from "./myOrderPort";

export const MY_ORDER_TABS: { tab: MyOrderTab; label: string }[] = [
  { tab: "ALL", label: "전체 주문" },
  { tab: "CANCELED", label: "주문 취소" },
  { tab: "PAID", label: "결제 완료" },
  { tab: "IN_DELIVERY", label: "배송중" },
  { tab: "DELIVERED", label: "배송 완료" },
  { tab: "COMPLETED", label: "주문 확정" },
];

/** 주문 상태 + 쇼핑몰 배송 상태 → 탭 */
export function orderTabOf(order: MyOrderListItem, shop: OrderShop): Exclude<MyOrderTab, "ALL"> {
  if (["CANCELED", "CANCEL_REQUESTED", "PARTIALLY_CANCELED"].includes(order.status))
    return "CANCELED";
  if (shop.deliveryStatus === "CANCELED") return "CANCELED";
  if (order.status === "COMPLETED") return "COMPLETED";
  const byDelivery: Partial<Record<DeliveryStatus, Exclude<MyOrderTab, "ALL">>> = {
    IN_DELIVERY: "IN_DELIVERY",
    DELIVERED: "DELIVERED",
  };
  return byDelivery[shop.deliveryStatus] ?? "PAID";
}

/** 받은 주문 목록 → 탭별 카드 (쇼핑몰마다 한 장), 검색, 더 불러오기 */
export function toOrderList(orders: MyOrderListItem[], query: MyOrderQuery): MyOrderList {
  const keyword = query.keyword.trim().toLowerCase();
  const all: MyOrderCard[] = orders
    .flatMap((order) => order.shops.map((shop) => ({ order, shop, tab: orderTabOf(order, shop) })))
    .filter(
      ({ order, shop }) =>
        !keyword ||
        order.orderNumber.toLowerCase().includes(keyword) ||
        shop.shopName.toLowerCase().includes(keyword) ||
        shop.items.some((item) => item.productName.toLowerCase().includes(keyword))
    );
  const counts = Object.fromEntries(
    MY_ORDER_TABS.map(({ tab }) => [
      tab,
      tab === "ALL" ? all.length : all.filter((card) => card.tab === tab).length,
    ])
  ) as Record<MyOrderTab, number>;
  const filtered = query.tab === "ALL" ? all : all.filter((card) => card.tab === query.tab);
  return { cards: filtered.slice(0, query.limit), counts, hasMore: filtered.length > query.limit };
}
