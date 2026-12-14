import { mockCartOf } from "@/service/cart/cartMock";
import { mockOk } from "@/service/mockOk";
import { hasMockSamples } from "@/service/mockSampleAccount";
import { mockPaymentFor, mockPaymentOf } from "@/service/payment/paymentMock";
import type { ApiResponse } from "@/types/response/apiResponse";

import { mockDelivery, mockMyOrders, mockReturnClaim } from "./myOrderData";
import type {
  MyOrderDetail,
  MyOrderListItem,
  MyOrderPort,
  MyReturnClaim,
  OrderItem,
  OrderShop,
} from "./myOrderPort";
import { toOrderList } from "./myOrderRules";

function notFound<T>(): ApiResponse<T> {
  return {
    status: 404,
    code: "ORDER4041",
    message: "주문을 찾을 수 없습니다.",
    data: null,
    errors: null,
  };
}

/** 계정별 주문·반품 (개발 서버가 켜져 있는 동안 남는다) */
type Account = { orders: MyOrderDetail[]; returns: Map<string, MyReturnClaim> };
const shared = globalThis as typeof globalThis & {
  __livepickMyOrderStoreV2?: Map<string, Account>;
};

function account(accountUuid: string): Account {
  shared.__livepickMyOrderStoreV2 ??= new Map();
  const store = shared.__livepickMyOrderStoreV2;
  let found = store.get(accountUuid);
  if (!found) {
    found = { orders: hasMockSamples(accountUuid) ? mockMyOrders() : [], returns: new Map() };
    store.set(accountUuid, found);
  }
  return found;
}

/** 결제가 승인되면 주문을 결제 완료로 (진짜는 이벤트로 비동기 반영) */
function synced(order: MyOrderDetail): MyOrderDetail {
  if (order.status !== "CREATED") return order;
  const payment = mockPaymentOf(`pay-${order.orderId}`);
  if (payment?.status !== "APPROVED") return order;
  order.status = "PAID";
  order.paidAt = payment.approvedAt;
  order.shops.forEach((shop) => {
    shop.deliveryStatus = "READY_FOR_SHIPPING";
    shop.items.forEach((item) => (item.status = "PAID"));
  });
  order.payment = { ...payment, cardLabel: "현대카드 (일시불)" };
  return order;
}

function find(accountUuid: string, orderId: string) {
  const order = account(accountUuid).orders.find((entry) => entry.orderId === orderId);
  return order ? synced(order) : null;
}

function toListItem(order: MyOrderDetail): MyOrderListItem {
  return {
    orderId: order.orderId,
    orderNumber: order.orderNumber,
    status: order.status,
    finalPaymentAmount: order.finalPaymentAmount,
    orderedAt: order.orderedAt,
    shops: order.shops,
    paymentLabel: order.payment?.method ?? null,
  };
}

let sequence = 984_210;

/** 대신 만든 주문의 받는 사람을 실제 배송지로 바꾼다 */
export function setMockReceiver(
  accountUuid: string,
  orderId: string,
  receiver: MyOrderDetail["receiver"]
) {
  const order = find(accountUuid, orderId);
  if (!order) return;
  order.receiver = receiver;
  order.ordererName = receiver?.name ?? order.ordererName;
}

/** 이 쇼핑몰에 들어온 결제 완료 주문 (판매자 주문 화면에 함께 보여 준다) */
export function mockPaidOrdersOfShop(shopId: string) {
  return [...(shared.__livepickMyOrderStoreV2?.values() ?? [])]
    .flatMap((entry) => entry.orders.map(synced))
    .filter((order) => order.status !== "CREATED")
    .flatMap((order) =>
      order.shops.filter((shop) => shop.shopId === shopId).map((shop) => ({ order, shop }))
    );
}

export const myOrderMock: MyOrderPort = {
  async getSummary(viewer) {
    const orders = account(viewer.accountUuid)
      .orders.map(synced)
      .filter((order) => order.status === "PAID");
    const count = (status: string) =>
      orders.filter((order) => order.shops.some((shop) => shop.deliveryStatus === status)).length;
    return mockOk({
      inProgressCount: orders.length,
      preparingCount: count("READY_FOR_SHIPPING"),
      inDeliveryCount: count("IN_DELIVERY"),
      deliveredCount: count("DELIVERED"),
    });
  },
  async getOrders(viewer, query) {
    // 가짜 데이터는 2025년 예시라 기간으로 거르지 않는다
    const orders = account(viewer.accountUuid)
      .orders.map(synced)
      .filter((order) => order.status !== "CREATED")
      .sort((a, b) => b.orderedAt.localeCompare(a.orderedAt))
      .map(toListItem);
    return mockOk(toOrderList(orders, query));
  },
  async getOrder(viewer, orderId) {
    const order = find(viewer.accountUuid, orderId);
    return order ? mockOk(structuredClone(order)) : notFound();
  },
  async createOrder(viewer, request) {
    const cart = mockCartOf(viewer.accountUuid);
    const shops: OrderShop[] = [];
    for (const shopRequest of request.shops) {
      const cartShop = cart.shops.find((entry) => entry.shopId === shopRequest.shopId);
      if (!cartShop) continue;
      const items: OrderItem[] = shopRequest.items.flatMap((line) => {
        const cartItem = cartShop.items.find((entry) => entry.cartItemId === line.cartItemId);
        if (!cartItem) return [];
        return [
          {
            orderItemId: `oi-${cartItem.cartItemId}`,
            productId: cartItem.productId,
            optionCombinationId: cartItem.optionCombinationId,
            productName: cartItem.productName,
            optionName: cartItem.optionName,
            imageUrl: cartItem.imageUrl,
            purchaseChannel: cartItem.purchaseChannel,
            contentId: cartItem.contentId,
            contentTitle: cartItem.contentTitle,
            regularUnitPrice: cartItem.regularUnitPrice,
            saleUnitPrice: cartItem.saleUnitPrice,
            quantity: line.quantity,
            lineAmount: cartItem.saleUnitPrice * line.quantity,
            couponDiscountAmount: 0,
            status: "ORDERED" as const,
            sku: cartItem.productCode,
          },
        ];
      });
      if (items.length === 0) continue;
      const productAmount = items.reduce((sum, item) => sum + item.lineAmount, 0);
      const coupon = cartShop.coupons.find(
        (entry) => entry.userCouponId === shopRequest.userCouponId
      );
      const discountAmount = coupon ? Math.min(coupon.discountAmount, productAmount) : 0;
      if (discountAmount > 0) items[0].couponDiscountAmount = discountAmount;
      const free =
        cartShop.deliveryFee === 0 ||
        (cartShop.freeDeliveryThreshold !== null &&
          productAmount >= cartShop.freeDeliveryThreshold);
      const deliveryFee = free ? 0 : cartShop.deliveryFee;
      shops.push({
        orderShopId: `os-${cartShop.shopId}-${sequence}`,
        shopId: cartShop.shopId,
        shopName: cartShop.shopName,
        shopImageUrl: null,
        productAmount,
        discountAmount,
        deliveryFee,
        paymentAmount: productAmount - discountAmount + deliveryFee,
        deliveryRequest: shopRequest.deliveryRequest,
        deliveryStatus: "BEFORE_PAYMENT",
        items,
      });
    }
    if (shops.length === 0) {
      return {
        status: 400,
        code: "ORDER4001",
        message: "주문할 상품이 없습니다.",
        data: null,
        errors: null,
      };
    }
    sequence += 1;
    const now = new Date().toISOString();
    const regular = shops
      .flatMap((shop) => shop.items)
      .reduce((sum, item) => sum + item.regularUnitPrice * item.quantity, 0);
    const sum = (key: "productAmount" | "discountAmount" | "deliveryFee" | "paymentAmount") =>
      shops.reduce((total, shop) => total + shop[key], 0);
    const order: MyOrderDetail = {
      orderId: `order-${sequence}`,
      orderNumber: `ORD-20250520-${sequence}`,
      status: "CREATED",
      orderSource: request.orderSource,
      totalRegularAmount: regular,
      totalProductAmount: sum("productAmount"),
      totalDiscountAmount: sum("discountAmount"),
      totalDeliveryFee: sum("deliveryFee"),
      finalPaymentAmount: sum("paymentAmount"),
      totalRefundedAmount: 0,
      ordererName: "홍길동",
      receiver: {
        name: "홍길동",
        phone: "010-1234-5678",
        zipCode: "06164",
        address: "서울특별시 강남구 테헤란로 152",
        addressDetail: "강남파이낸스센터 14층",
      },
      orderedAt: now,
      paidAt: null,
      canceledAt: null,
      shops,
      coupons: [],
      payment: null,
    };
    account(viewer.accountUuid).orders.unshift(order);
    mockPaymentFor(order.orderId, order.finalPaymentAmount, false);
    return mockOk({
      orderId: order.orderId,
      orderNumber: order.orderNumber,
      status: order.status,
      totalProductAmount: order.totalProductAmount,
      totalDiscountAmount: order.totalDiscountAmount,
      totalDeliveryFee: order.totalDeliveryFee,
      finalPaymentAmount: order.finalPaymentAmount,
      orderedAt: order.orderedAt,
    });
  },
  async cancelOrder(viewer, orderId) {
    const order = find(viewer.accountUuid, orderId);
    if (!order) return notFound();
    if (
      order.status !== "PAID" ||
      order.shops.some((shop) => shop.deliveryStatus !== "READY_FOR_SHIPPING")
    ) {
      return {
        status: 409,
        code: "ORDER4091",
        message: "이미 발송된 주문은 취소할 수 없어요. 반품을 신청해 주세요.",
        data: null,
        errors: null,
      };
    }
    order.status = "CANCELED";
    order.canceledAt = new Date().toISOString();
    order.totalRefundedAmount = order.finalPaymentAmount;
    order.shops.forEach((shop) => {
      shop.deliveryStatus = "CANCELED";
      shop.items.forEach((item) => (item.status = "CANCELED"));
    });
    return mockOk({
      orderId,
      status: order.status,
      cancelRequestId: `cancel-${orderId}`,
      refundAmount: order.finalPaymentAmount,
    });
  },
  async confirmPurchase(viewer, orderId) {
    const order = find(viewer.accountUuid, orderId);
    if (!order) return notFound();
    order.status = "COMPLETED";
    return mockOk(null);
  },
  async getDelivery(viewer, orderId) {
    const order = find(viewer.accountUuid, orderId);
    return order ? mockOk(mockDelivery(order)) : notFound();
  },
  async requestReturn(viewer, orderId, request) {
    const order = find(viewer.accountUuid, orderId);
    if (!order) return notFound();
    const claimId = `claim-${Date.now()}`;
    const claim = mockReturnClaim(order, claimId, request);
    account(viewer.accountUuid).returns.set(claimId, claim);
    order.shops.forEach((shop) => (shop.deliveryStatus = "RETURN_REQUESTED"));
    return mockOk(claim);
  },
  async getReturn(viewer, orderId, claimId) {
    const order = find(viewer.accountUuid, orderId);
    if (!order) return notFound();
    const claim =
      account(viewer.accountUuid).returns.get(claimId) ?? mockReturnClaim(order, claimId);
    return mockOk(claim);
  },
};
