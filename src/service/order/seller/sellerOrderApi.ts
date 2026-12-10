import { gatewayClient } from "@/service/gatewayClient";
import { unsupported } from "@/service/unsupported";
import type { PageResult } from "@/types/response/pageResult";

import type {
  SellerOrderDetail,
  SellerOrderPort,
  SellerOrderQuery,
  SellerOrderRow,
  SellerRequest,
} from "./sellerOrderPort";
import { sellerChannelOf } from "./sellerOrderRules";

function base(shopUuid: string) {
  return `/api/v1/seller/shops/${encodeURIComponent(shopUuid)}/orders`;
}

function auth(accessToken: string | null) {
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;
}

/** 백엔드 LocalDateTime(오프셋 없음)은 한국 시간 */
function iso(value: string) {
  return /([zZ]|[+-]\d{2}:?\d{2})$/.test(value) ? value : `${value}+09:00`;
}

function dated<T extends { orderedAt: string; paidAt: string | null }>(order: T): T {
  return { ...order, orderedAt: iso(order.orderedAt), paidAt: order.paidAt && iso(order.paidAt) };
}

/** 화면 단계 → 백엔드 검색 조건 (발주 확인이 없어 결제완료·배송준비는 같은 조건) */
function filterOf(stage: SellerOrderQuery["stage"]) {
  switch (stage) {
    case "PAID":
    case "PREPARING":
      return { orderStatus: "PAID", deliveryStatus: "READY_FOR_SHIPPING" };
    case "IN_DELIVERY":
      return { deliveryStatus: "IN_DELIVERY" };
    case "DELIVERED":
      return { deliveryStatus: "DELIVERED" };
    case "CLAIM":
      return { orderStatus: "CANCEL_REQUESTED" };
    case "CANCELED":
      return { orderStatus: "CANCELED" };
    default:
      return {};
  }
}

async function total({ shopUuid, accessToken }: SellerRequest, params: Record<string, string>) {
  const response = await gatewayClient.get<PageResult<SellerOrderRow>>(base(shopUuid), {
    params: { ...params, page: 0, size: 1 },
    headers: auth(accessToken),
  });
  return response.data?.totalElements ?? 0;
}

export const sellerOrderApi: SellerOrderPort = {
  async getOrders({ shopUuid, accessToken }, query) {
    const response = await gatewayClient.get<PageResult<SellerOrderRow>>(base(shopUuid), {
      params: {
        ...filterOf(query.stage),
        from: query.from,
        to: query.to,
        page: query.page,
        size: query.size,
      },
      headers: auth(accessToken),
    });
    if (!response.data) return response;
    // 채널·검색어는 백엔드 조건에 없어 받은 쪽 안에서만 거른다
    const keyword = query.keyword.trim().toLowerCase();
    const content = response.data.content
      .map(dated)
      .filter(
        (row) =>
          (query.channel === "ALL" || sellerChannelOf(row) === query.channel) &&
          (!keyword ||
            row.orderNumber.toLowerCase().includes(keyword) ||
            row.receiverName.toLowerCase().includes(keyword) ||
            row.items.some((item) => item.productName.toLowerCase().includes(keyword)))
      );
    return { ...response, data: { ...response.data, content } };
  },

  async getCounts(request) {
    const from = new Date(Date.now() - 7 * 86_400_000).toISOString().slice(0, 10);
    const [all, paid, inDelivery, delivered, cancelClaims, returnClaims] = await Promise.all([
      total(request, {}),
      total(request, { orderStatus: "PAID", deliveryStatus: "READY_FOR_SHIPPING" }),
      total(request, { deliveryStatus: "IN_DELIVERY" }),
      total(request, { deliveryStatus: "DELIVERED", from }),
      total(request, { orderStatus: "CANCEL_REQUESTED" }),
      total(request, { deliveryStatus: "RETURN_REQUESTED" }),
    ]);
    return {
      status: 200,
      code: "COMMON200",
      message: "OK",
      errors: null,
      data: {
        all,
        paid,
        unconfirmed: paid,
        preparing: paid,
        waitingTracking: paid,
        inDelivery,
        delivered,
        claims: cancelClaims + returnClaims,
        cancelClaims,
        returnClaims,
      },
    };
  },

  async getOrder({ shopUuid, accessToken }, orderShopId) {
    const response = await gatewayClient.get<SellerOrderDetail>(
      `${base(shopUuid)}/${encodeURIComponent(orderShopId)}`,
      { headers: auth(accessToken) }
    );
    return response.data ? { ...response, data: dated(response.data) } : response;
  },

  async cancel({ shopUuid, accessToken }, orderShopId, reasonDetail) {
    const response = await gatewayClient.post(
      `${base(shopUuid)}/${encodeURIComponent(orderShopId)}/cancel`,
      { reasonDetail },
      { headers: auth(accessToken) }
    );
    return { ...response, data: null };
  },

  async updateDelivery({ shopUuid, accessToken }, orderShopId, body) {
    const response = await gatewayClient.patch(
      `${base(shopUuid)}/${encodeURIComponent(orderShopId)}/delivery`,
      body,
      { headers: auth(accessToken) }
    );
    return { ...response, data: null };
  },

  async confirmOrders() {
    return unsupported("발주 확인은 아직 지원하지 않아요. 송장을 등록하면 바로 배송중이 됩니다.");
  },
};
