import { API_FALLBACK, canFallBack } from "@/lib/apiFallback";
import type { UserViewer } from "@/lib/user/userViewer";
import { mockOk } from "@/service/mockOk";
import { addressService } from "@/service/profile/address";

import { myOrderApi } from "./myOrderApi";
import { myOrderMock, setMockReceiver } from "./myOrderMock";
import type { MyOrderPort } from "./myOrderPort";

/** 주문 생성이 실패해 프론트가 대신 만든 주문인지 */
async function isStandIn(viewer: UserViewer, orderId: string) {
  return (await myOrderMock.getOrder(viewer, orderId)).data !== null;
}

const port = async (viewer: UserViewer, orderId: string) =>
  (await isStandIn(viewer, orderId)) ? myOrderMock : myOrderApi;

/** order-service 가 실패하면 프론트 임시 주문으로 결제 · 조회 · 취소까지 이어 간다 */
const withStandIn: MyOrderPort = {
  async getSummary(viewer) {
    const [real, mine] = await Promise.all([
      myOrderApi.getSummary(viewer),
      myOrderMock.getSummary(viewer),
    ]);
    if (!real.data || !mine.data) return canFallBack(real) ? mine : real;
    return mockOk({
      inProgressCount: real.data.inProgressCount + mine.data.inProgressCount,
      preparingCount: real.data.preparingCount + mine.data.preparingCount,
      inDeliveryCount: real.data.inDeliveryCount + mine.data.inDeliveryCount,
      deliveredCount: real.data.deliveredCount + mine.data.deliveredCount,
    });
  },
  async getOrders(viewer, query) {
    const [real, mine] = await Promise.all([
      myOrderApi.getOrders(viewer, query),
      myOrderMock.getOrders(viewer, query),
    ]);
    if (!real.data || !mine.data) return canFallBack(real) ? mine : real;
    if (mine.data.cards.length === 0) return real;
    const counts = { ...real.data.counts };
    for (const key of Object.keys(counts) as (keyof typeof counts)[]) {
      counts[key] += mine.data.counts[key];
    }
    const cards = [...mine.data.cards, ...real.data.cards];
    return {
      ...real,
      data: {
        cards: cards.slice(0, query.limit),
        counts,
        hasMore: real.data.hasMore || mine.data.hasMore || cards.length > query.limit,
      },
    };
  },
  async createOrder(viewer, request, idempotencyKey) {
    const real = await myOrderApi.createOrder(viewer, request, idempotencyKey);
    if (!canFallBack(real)) return real;
    const made = await myOrderMock.createOrder(viewer, request, idempotencyKey);
    if (!made.data) return real;
    const address = (await addressService().getAddresses(viewer)).data?.find(
      (entry) => entry.addressId === request.addressId
    );
    if (address) {
      setMockReceiver(viewer.accountUuid, made.data.orderId, {
        name: address.recipientName,
        phone: address.phone,
        zipCode: address.zipCode,
        address: address.address1,
        addressDetail: address.address2,
      });
    }
    return made;
  },
  getOrder: async (viewer, orderId) => (await port(viewer, orderId)).getOrder(viewer, orderId),
  cancelOrder: async (viewer, orderId, reason) =>
    (await port(viewer, orderId)).cancelOrder(viewer, orderId, reason),
  confirmPurchase: async (viewer, orderId) =>
    (await port(viewer, orderId)).confirmPurchase(viewer, orderId),
  getDelivery: async (viewer, orderId) =>
    (await port(viewer, orderId)).getDelivery(viewer, orderId),
  requestReturn: async (viewer, orderId, request) =>
    (await port(viewer, orderId)).requestReturn(viewer, orderId, request),
  getReturn: async (viewer, orderId, claimId) =>
    (await port(viewer, orderId)).getReturn(viewer, orderId, claimId),
};

export const myOrderWithFallback: MyOrderPort = API_FALLBACK ? withStandIn : myOrderApi;
