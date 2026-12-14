import { readsFallback } from "@/lib/apiFallback";
import { shopApiMode } from "@/lib/apiMode";

import { shopSubscriptionApi } from "./shopSubscriptionApi";
import { shopSubscriptionMock } from "./shopSubscriptionMock";
import type { ShopSubscriptionPort } from "./shopSubscriptionPort";

/** API_MODE=api 면 진짜 shop-service(USER-SHOP-01~03), 아니면 가짜 저장소. 사용자마다 달라서 캐시하지 않는다 */
export function shopSubscriptionService(): ShopSubscriptionPort {
  return shopApiMode() === "api"
    ? readsFallback(shopSubscriptionApi, shopSubscriptionMock)
    : shopSubscriptionMock;
}
