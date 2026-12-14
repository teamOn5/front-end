import type { UserViewer } from "@/lib/user/userViewer";
import type { ApiResponse } from "@/types/response/apiResponse";
import { gatewayClient } from "@/service/gatewayClient";
import { paymentApi } from "@/service/payment/paymentApi";
import type { PageResult } from "@/types/response/pageResult";

import type {
  CreatedOrder,
  MyOrderDetail,
  MyOrderListItem,
  MyOrderPort,
  MyReturnClaim,
  OrderCancelResult,
  ReturnReasonCode,
} from "./myOrderPort";
import { RETURN_REASONS } from "./myOrderPort";
import { deliveryOf, toOrderList } from "./myOrderRules";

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

/** order-service OrderReturnResponse */
type OrderReturnResponse = {
  returnId: string;
  orderId: string;
  orderShopId: string;
  reasonCode: ReturnReasonCode;
  buyerFault: boolean;
  reasonDetail: string | null;
  returnFee: number;
  requestedAt: string;
};

/** 반품 응답에는 상품 정보가 없어 주문 상세를 같이 읽어 접수 내역을 만든다 */
async function claimOf(
  viewer: UserViewer,
  response: ApiResponse<OrderReturnResponse>
): Promise<ApiResponse<MyReturnClaim>> {
  const claim = response.data;
  if (!claim) return { ...response, data: null };
  const order = await gatewayClient.get<Omit<MyOrderDetail, "payment">>(
    `${PATH}/${id(claim.orderId)}`,
    { headers: auth(viewer) }
  );
  const shop = order.data?.shops.find((entry) => entry.orderShopId === claim.orderShopId);
  if (!order.data || !shop) return { ...order, data: null };
  const items = shop.items;
  const [first, ...rest] = items;
  const sum = (pick: (item: (typeof items)[number]) => number) =>
    items.reduce((total, item) => total + pick(item), 0);
  const productAmount = sum((item) => item.lineAmount);
  const couponReclaim = sum((item) => item.couponDiscountAmount);
  return {
    ...response,
    data: {
      claimId: claim.returnId,
      claimNumber: order.data.orderNumber,
      orderId: claim.orderId,
      orderNumber: order.data.orderNumber,
      requestedAt: iso(claim.requestedAt) ?? claim.requestedAt,
      typeLabel: "반품",
      shopName: shop.shopName,
      courierBundle: shop.shopName,
      item: {
        productName: rest.length ? `${first.productName} 외 ${rest.length}건` : first.productName,
        brand: shop.shopName,
        optionName: first.optionName ?? "-",
        imageUrl: first.imageUrl,
        quantity: sum((item) => item.quantity),
        paidAmount: productAmount - couponReclaim,
        sizeLabel: null,
      },
      reasonLabel: RETURN_REASONS.find((r) => r.code === claim.reasonCode)?.label ?? "기타",
      buyerFault: claim.buyerFault,
      reasonDetail: claim.reasonDetail ?? "",
      returnFee: claim.returnFee,
      pickup: null,
      refund: {
        productAmount,
        couponReclaim,
        pointReclaim: 0,
        returnFee: claim.returnFee,
        finalAmount: Math.max(0, productAmount - couponReclaim - claim.returnFee),
        method: "원 결제수단 취소",
        methodDetail: "결제하신 수단",
        timing: "판매자 검수·승인 후",
      },
    },
  };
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

  async confirmPurchase(viewer, orderId) {
    const response = await gatewayClient.post(
      `${PATH}/${id(orderId)}/confirm`,
      {},
      { headers: auth(viewer) }
    );
    return { ...response, data: null };
  },

  async getDelivery(viewer, orderId, orderShopId) {
    const response = await gatewayClient.get<Omit<MyOrderDetail, "payment">>(
      `${PATH}/${id(orderId)}`,
      { headers: auth(viewer) }
    );
    if (!response.data) return { ...response, data: null };
    const order = response.data;
    return {
      ...response,
      data: deliveryOf({ ...order, paidAt: iso(order.paidAt) }, orderShopId),
    };
  },

  // 반품은 쇼핑몰 묶음 단위다. 상품을 골라 보내는 값과 사진 첨부는 백엔드에 없다
  async requestReturn(viewer, orderId, request) {
    const created = await gatewayClient.post<OrderReturnResponse>(
      `${PATH}/${id(orderId)}/returns`,
      {
        orderShopId: request.orderShopId,
        reasonCode: request.reasonCode,
        reasonDetail: request.reasonDetail || null,
        pickupMethod: request.pickupMethod,
        driverMessage: request.driverMessage || null,
      },
      { headers: auth(viewer) }
    );
    return claimOf(viewer, created);
  },

  async getReturn(viewer, orderId, claimId) {
    const found = await gatewayClient.get<OrderReturnResponse>(
      `${PATH}/${id(orderId)}/returns/${id(claimId)}`,
      { headers: auth(viewer) }
    );
    return claimOf(viewer, found);
  },
};
