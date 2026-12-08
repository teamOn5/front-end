import type { ShopViewer } from "@/lib/shop/shopViewer";
import { gatewayClient } from "@/service/gatewayClient";

import type { ShopSubscription, ShopSubscriptionPort } from "./shopSubscriptionPort";

function path(shopUuid: string) {
  return `/api/v1/shop/${encodeURIComponent(shopUuid)}/subscription`;
}

/**
 * 토큰 + X-User-UUID 를 같이 보낸다.
 * (게이트웨이는 지금 X-Account-Id 로 바꿔 넘기고, shop-service 는 X-User-UUID 를 읽는다. 이름이 맞춰지면 헤더만 정리)
 */
function headers(viewer: ShopViewer) {
  const result: Record<string, string> = { "X-User-UUID": viewer.accountUuid };
  if (viewer.accessToken) result.Authorization = `Bearer ${viewer.accessToken}`;
  return { headers: result };
}

/** 진짜 shop-service 구독 API (USER-SHOP-01~03) */
export const shopSubscriptionApi: ShopSubscriptionPort = {
  getMySubscription(viewer, shopUuid) {
    return gatewayClient.get<ShopSubscription>(path(shopUuid), headers(viewer));
  },
  subscribe(viewer, shopUuid) {
    return gatewayClient.put<ShopSubscription>(path(shopUuid), undefined, headers(viewer));
  },
  unsubscribe(viewer, shopUuid) {
    return gatewayClient.delete<ShopSubscription>(path(shopUuid), headers(viewer));
  },
};
