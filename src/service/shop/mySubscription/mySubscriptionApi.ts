import type { UserViewer } from "@/lib/user/userViewer";
import { gatewayClient } from "@/service/gatewayClient";
import { shopSubscriptionService } from "@/service/shop/subscription";

import type {
  MySubscriptionPort,
  SubscribedShop,
  SubscriptionCategory,
} from "./mySubscriptionPort";

function auth({ accessToken }: UserViewer) {
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;
}

export const mySubscriptionApi: MySubscriptionPort = {
  /** (임시 경로) 내 구독 목록 */
  getMySubscriptions(viewer) {
    return gatewayClient.get<SubscribedShop[]>("/api/v1/shop/subscriptions/me", {
      headers: auth(viewer),
    });
  },
  /** (임시 경로) */
  getCategories() {
    return gatewayClient.get<SubscriptionCategory[]>("/api/v1/categories/tree");
  },
  /** 이미 있는 구독 API(USER-SHOP-03)를 그대로 쓴다 */
  async unsubscribe(viewer, shopUuid) {
    const response = await shopSubscriptionService().unsubscribe(viewer, shopUuid);
    return { ...response, data: null };
  },
};
