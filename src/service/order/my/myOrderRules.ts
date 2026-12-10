import type {
  DeliveryStatus,
  DeliveryStepState,
  MyDeliveryTracking,
  MyOrderCard,
  MyOrderDetail,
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

/** 배송 상태 → 지금 단계 (4 = 모두 끝남, -1 = 단계 없음: 취소·반품) */
const DELIVERY_STEP: Record<DeliveryStatus, number> = {
  BEFORE_PAYMENT: 0,
  READY_FOR_SHIPPING: 1,
  IN_DELIVERY: 2,
  DELIVERED: 4,
  RETURN_REQUESTED: -1,
  RETURNED: -1,
  CANCELED: -1,
};

/** 주문 상세만으로 만드는 배송 조회 (택배사·운송장·이동 이력은 백엔드가 주지 않는다) */
export function deliveryOf(
  order: Omit<MyOrderDetail, "payment">,
  orderShopId?: string
): MyDeliveryTracking | null {
  const shop = order.shops.find((entry) => entry.orderShopId === orderShopId) ?? order.shops[0];
  if (!shop) return null;
  const current = DELIVERY_STEP[shop.deliveryStatus];
  const state = (index: number): DeliveryStepState =>
    index < current ? "DONE" : index === current ? "CURRENT" : "TODO";
  return {
    orderId: order.orderId,
    orderNumber: order.orderNumber,
    orderShopId: shop.orderShopId,
    shopName: shop.shopName,
    deliveryStatus: shop.deliveryStatus,
    courierCompany: null,
    trackingNumber: null,
    progressPercent: Math.round((Math.min(Math.max(current, 0), 3) / 3) * 100),
    currentLocation: null,
    syncedAt: null,
    steps: ["결제", "상품 준비", "배송중", "배송 완료"].map((title, index) => ({
      label: `STEP ${index + 1}`,
      title,
      at: index === 0 ? order.paidAt : null,
      state: state(index),
    })),
    driver: null,
    events: [],
    receiver: order.receiver,
    deliveryRequest: shop.deliveryRequest,
    isDefaultAddress: false,
    fromOrderOnly: true,
    shops: order.shops.map(({ orderShopId: id, shopName }) => ({ orderShopId: id, shopName })),
  };
}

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
