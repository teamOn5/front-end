import type { UserViewer } from "@/lib/user/userViewer";
import { gatewayClient } from "@/service/gatewayClient";
import type { PageResult } from "@/types/response/pageResult";

import type { MyOrderPort } from "./myOrderPort";

/** order-service OrderSummaryResponse 중 여기서 쓰는 값만 */
type OrderSummaryResponse = {
  orderId: string;
  status: string;
  shops: { deliveryStatus: string }[];
};

function auth({ accessToken }: UserViewer) {
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;
}

export const myOrderApi: MyOrderPort = {
  async getSummary(viewer) {
    const response = await gatewayClient.get<PageResult<OrderSummaryResponse>>("/api/v1/orders", {
      params: { status: "PAID", page: 0, size: 50 },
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
};
