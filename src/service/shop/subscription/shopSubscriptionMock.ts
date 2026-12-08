import { mockOk } from "@/service/mockOk";

import type { ShopSubscription, ShopSubscriptionPort } from "./shopSubscriptionPort";

/**
 * 가짜 구독 저장소 (계정 + 쇼핑몰 → 구독 상태). 개발 서버가 켜져 있는 동안 남는다.
 * 처음에는 구독 전 상태다. 백엔드처럼 같은 요청을 다시 보내도 그대로 응답한다.
 */
const shared = globalThis as typeof globalThis & {
  __livepickShopSubscriptionStoreV1?: Map<string, ShopSubscription>;
};
shared.__livepickShopSubscriptionStoreV1 ??= new Map();
const store = shared.__livepickShopSubscriptionStoreV1;

function key(accountUuid: string, shopUuid: string) {
  return `${accountUuid}::${shopUuid}`;
}

function current(accountUuid: string, shopUuid: string): ShopSubscription {
  return (
    store.get(key(accountUuid, shopUuid)) ?? {
      shopUuid,
      isActive: false,
      subscribedAt: null,
      unsubscribedAt: null,
    }
  );
}

export const shopSubscriptionMock: ShopSubscriptionPort = {
  async getMySubscription(viewer, shopUuid) {
    return mockOk({ ...current(viewer.accountUuid, shopUuid) });
  },

  async subscribe(viewer, shopUuid) {
    const prev = current(viewer.accountUuid, shopUuid);
    if (prev.isActive) return mockOk({ ...prev });
    const next: ShopSubscription = {
      shopUuid,
      isActive: true,
      subscribedAt: new Date().toISOString(),
      unsubscribedAt: null,
    };
    store.set(key(viewer.accountUuid, shopUuid), next);
    return mockOk({ ...next });
  },

  async unsubscribe(viewer, shopUuid) {
    const prev = current(viewer.accountUuid, shopUuid);
    if (!prev.isActive) return mockOk({ ...prev });
    const next: ShopSubscription = {
      ...prev,
      isActive: false,
      unsubscribedAt: new Date().toISOString(),
    };
    store.set(key(viewer.accountUuid, shopUuid), next);
    return mockOk({ ...next });
  },
};
