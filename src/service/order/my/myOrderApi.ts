import type { UserViewer } from "@/lib/user/userViewer";
import { gatewayClient } from "@/service/gatewayClient";
import { paymentApi } from "@/service/payment/paymentApi";
import type { PageResult } from "@/types/response/pageResult";

import type {
  CreatedOrder,
  MyDeliveryTracking,
  MyOrderDetail,
  MyOrderListItem,
  MyOrderPort,
  MyReturnClaim,
  OrderCancelResult,
} from "./myOrderPort";
import { toOrderList } from "./myOrderRules";

const PATH = "/api/v1/orders";
/** 한 번에 받을 주문 수 (탭 나누기·검색은 받은 목록으로 한다) */
const FETCH_SIZE = 50;

function auth({ accessToken }: UserViewer) {
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;
}

const id = (value: string) => encodeURIComponent(value);

/** 백엔드 LocalDateTime(오프셋 없음)은 한국 시간 */
function iso(value: string | null | undefined) {
  if (!value) return null;
  return /([zZ]|[+-]\d{2}:?\d{2})$/.test(value) ? value : `${value}+09:00`;
}

export const myOrderApi: MyOrderPort = {
  async getSummary(viewer) {
    const response = await gatewayClient.get<PageResult<MyOrderListItem>>(PATH, {
      params: { status: "PAID", page: 0, size: FETCH_SIZE },
      headers: auth(viewer),
    });
    if (!response.data) return { ...response, data: null };
    const orders = response.data.content;
    const count = (status: string) =>
      orders.filter((order) => order.shops.some((shop) => shop.deliveryStatus === status)).length;
    return {
      ...response,
      data: {
        inProgressCount: response.data.totalElements,
        preparingCount: count("READY_FOR_SHIPPING"),
        inDeliveryCount: count("IN_DELIVERY"),
        deliveredCount: count("DELIVERED"),
      },
    };
  },

  async getOrders(viewer, query) {
    const response = await gatewayClient.get<PageResult<MyOrderListItem>>(PATH, {
      params: { from: query.from, to: query.to, page: 0, size: FETCH_SIZE },
      headers: auth(viewer),
    });
    if (!response.data) return { ...response, data: null };
    const orders = response.data.content.map((order) => ({
      ...order,
      orderedAt: iso(order.orderedAt) ?? order.orderedAt,
    }));
    return { ...response, data: toOrderList(orders, query) };
  },

  async getOrder(viewer, orderId) {
    const response = await gatewayClient.get<Omit<MyOrderDetail, "payment">>(
      `${PATH}/${id(orderId)}`,
      {
        headers: auth(viewer),
      }
    );
    if (!response.data) return { ...response, data: null };
    const order = response.data;
    // 결제는 payment-service: 주문 ID → 결제 ID → 결제 상세
    const prepared = await paymentApi.prepare(viewer, orderId);
    const detail = prepared.data
      ? await paymentApi.getPayment(viewer, prepared.data.paymentId)
      : null;
    const payment = detail?.data
      ? {
          ...detail.data,
          approvedAt: iso(detail.data.approvedAt),
          cardLabel: null,
        }
      : null;
    return {
      ...response,
      data: {
        ...order,
        orderedAt: iso(order.orderedAt) ?? order.orderedAt,
        paidAt: iso(order.paidAt),
        canceledAt: iso(order.canceledAt),
        payment,
      },
    };
  },

  createOrder(viewer, request, idempotencyKey) {
    return gatewayClient.post<CreatedOrder>(PATH, request, {
      headers: { ...auth(viewer), "Idempotency-Key": idempotencyKey },
    });
  },

  cancelOrder(viewer, orderId, reasonDetail) {
    return gatewayClient.post<OrderCancelResult>(
      `${PATH}/${id(orderId)}/cancel`,
      { reasonDetail },
      {
        headers: auth(viewer),
      }
    );
  },

  /** (임시 경로) */
  async confirmPurchase(viewer, orderId) {
    const response = await gatewayClient.post(
      `${PATH}/${id(orderId)}/confirm`,
      {},
      { headers: auth(viewer) }
    );
    return { ...response, data: null };
  },

  /** (임시 경로) */
  getDelivery(viewer, orderId) {
    return gatewayClient.get<MyDeliveryTracking>(`${PATH}/${id(orderId)}/delivery`, {
      headers: auth(viewer),
    });
  },

  /** (임시 경로) */
  requestReturn(viewer, orderId, request) {
    return gatewayClient.post<MyReturnClaim>(`${PATH}/${id(orderId)}/returns`, request, {
      headers: auth(viewer),
    });
  },

  /** (임시 경로) */
  getReturn(viewer, orderId, claimId) {
    return gatewayClient.get<MyReturnClaim>(`${PATH}/${id(orderId)}/returns/${id(claimId)}`, {
      headers: auth(viewer),
    });
  },
};
