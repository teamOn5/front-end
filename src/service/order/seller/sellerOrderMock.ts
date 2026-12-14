import { mockOk } from "@/service/mockOk";
import { mockPaidOrdersOfShop } from "@/service/order/my/myOrderMock";
import { pageOf } from "@/service/order/my/myOrderPort";
import type { ApiResponse } from "@/types/response/apiResponse";

import { mockSellerOrders } from "./sellerOrderData";
import type { SellerOrderPort, SellerOrderRow } from "./sellerOrderPort";
import { sellerChannelOf, sellerStageOf } from "./sellerOrderRules";

/** 쇼핑몰별 주문 (개발 서버가 켜져 있는 동안 남는다) */
const shared = globalThis as typeof globalThis & {
  __livepickSellerOrderStoreV1?: Map<string, SellerOrderRow[]>;
};

function rows(shopUuid: string) {
  shared.__livepickSellerOrderStoreV1 ??= new Map();
  const store = shared.__livepickSellerOrderStoreV1;
  let found = store.get(shopUuid);
  if (!found) {
    found = mockSellerOrders();
    store.set(shopUuid, found);
  }
  // 구매 화면에서 만든 임시 주문도 함께 보여 준다
  for (const { order, shop } of mockPaidOrdersOfShop(shopUuid)) {
    if (found.some((row) => row.orderShopId === shop.orderShopId)) continue;
    found.unshift({
      orderShopId: shop.orderShopId,
      orderId: order.orderId,
      orderNumber: order.orderNumber,
      orderStatus: order.status,
      deliveryStatus: shop.deliveryStatus,
      orderedAt: order.orderedAt,
      paidAt: order.paidAt,
      receiverName: order.receiver?.name ?? "",
      receiverPhone: order.receiver?.phone ?? null,
      receiverAddress:
        `${order.receiver?.address ?? ""} ${order.receiver?.addressDetail ?? ""}`.trim(),
      ordererName: order.ordererName,
      productAmount: shop.productAmount,
      discountAmount: shop.discountAmount,
      deliveryFee: shop.deliveryFee,
      paymentAmount: shop.paymentAmount,
      items: shop.items,
    });
  }
  return found;
}

function notFound<T>(): ApiResponse<T> {
  return {
    status: 404,
    code: "ORDER4041",
    message: "주문을 찾을 수 없습니다.",
    data: null,
    errors: null,
  };
}

export const sellerOrderMock: SellerOrderPort = {
  async getReturn({ shopUuid }, orderShopId) {
    const row = rows(shopUuid).find((entry) => entry.orderShopId === orderShopId);
    if (!row) return notFound();
    return mockOk({
      status: "REQUESTED" as const,
      reasonLabel: row.claimReason ?? "단순 변심 (구매자 귀책 - 왕복 배송비 부담)",
      buyerFault: true,
      reasonDetail: null,
      pickupMethod: "COURIER_PICKUP" as const,
      driverMessage: null,
      returnFee: 6_000,
    });
  },
  async decideReturn({ shopUuid }, orderShopId, rejectReason) {
    const row = rows(shopUuid).find((entry) => entry.orderShopId === orderShopId);
    if (!row) return notFound();
    row.deliveryStatus = rejectReason === null ? "RETURNED" : "DELIVERED";
    return mockOk(null);
  },
  async getOrders({ shopUuid }, query) {
    const keyword = query.keyword.trim().toLowerCase();
    const filtered = rows(shopUuid).filter(
      (row) =>
        (query.stage === "ALL" || sellerStageOf(row) === query.stage) &&
        (query.channel === "ALL" || sellerChannelOf(row) === query.channel) &&
        (!query.courier || row.courierCompany === query.courier) &&
        (!keyword ||
          row.orderNumber.toLowerCase().includes(keyword) ||
          row.receiverName.toLowerCase().includes(keyword) ||
          row.items.some((item) => item.productName.toLowerCase().includes(keyword)))
    );
    return mockOk(pageOf(structuredClone(filtered), query.page, query.size));
  },
  async getCounts({ shopUuid }) {
    const list = rows(shopUuid);
    const stage = (value: string) => list.filter((row) => sellerStageOf(row) === value).length;
    const claims = list.filter((row) => sellerStageOf(row) === "CLAIM");
    return mockOk({
      all: list.length,
      paid: stage("PAID"),
      unconfirmed: stage("PAID"),
      preparing: stage("PREPARING"),
      waitingTracking: list.filter(
        (row) => sellerStageOf(row) === "PREPARING" && !row.trackingNumber
      ).length,
      inDelivery: stage("IN_DELIVERY"),
      delivered: stage("DELIVERED"),
      claims: claims.length,
      cancelClaims: claims.filter((row) => row.orderStatus === "CANCEL_REQUESTED").length,
      returnClaims: claims.filter((row) => row.deliveryStatus === "RETURN_REQUESTED").length,
    });
  },
  async getOrder({ shopUuid }, orderShopId) {
    const row = rows(shopUuid).find((entry) => entry.orderShopId === orderShopId);
    if (!row) return notFound();
    return mockOk({
      orderShopId: row.orderShopId,
      orderId: row.orderId,
      orderNumber: row.orderNumber,
      orderStatus: row.orderStatus,
      deliveryStatus: row.deliveryStatus,
      orderedAt: row.orderedAt,
      paidAt: row.paidAt,
      regularAmount: row.productAmount,
      productAmount: row.productAmount,
      discountAmount: row.discountAmount,
      deliveryFee: row.deliveryFee,
      paymentAmount: row.paymentAmount,
      delivery: {
        receiverName: row.receiverName,
        receiverPhone: row.receiverPhone ?? "",
        zipCode: "06164",
        address: row.receiverAddress ?? "",
        addressDetail: null,
        deliveryRequest: null,
      },
      items: row.items,
    });
  },
  async cancel({ shopUuid }, orderShopId) {
    const row = rows(shopUuid).find((entry) => entry.orderShopId === orderShopId);
    if (!row) return notFound();
    row.orderStatus = "CANCELED";
    row.deliveryStatus = "CANCELED";
    return mockOk(null);
  },
  async updateDelivery({ shopUuid }, orderShopId, body) {
    const row = rows(shopUuid).find((entry) => entry.orderShopId === orderShopId);
    if (!row) return notFound();
    row.deliveryStatus = body.deliveryStatus;
    row.courierCompany = body.courierCompany ?? row.courierCompany;
    row.trackingNumber = body.trackingNumber ?? row.trackingNumber;
    row.confirmed = true;
    return mockOk(null);
  },
  async confirmOrders({ shopUuid }, orderShopIds) {
    for (const row of rows(shopUuid))
      if (orderShopIds.includes(row.orderShopId)) row.confirmed = true;
    return mockOk(null);
  },
};
