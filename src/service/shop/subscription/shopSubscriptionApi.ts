import type { ShopViewer } from "@/lib/shop/shopViewer";
import { gatewayClient } from "@/service/gatewayClient";

import type { ShopSubscription, ShopSubscriptionPort } from "./shopSubscriptionPort";

function path(shopUuid: string) {
  return `/api/v1/shop/${encodeURIComponent(shopUuid)}/subscription`;
}

/**
 * 토큰만 보낸다. 게이트웨이가 토큰을 X-Account-Id 로 바꿔 shop-service 에 넘긴다
 * (사용자가 보낸 계정 헤더는 게이트웨이가 지운다).
 */
function headers(viewer: ShopViewer) {
  return {
    headers: viewer.accessToken ? { Authorization: `Bearer ${viewer.accessToken}` } : undefined,
  };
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
