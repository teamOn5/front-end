import { mockOk } from "@/service/mockOk";
import { hasMockSamples } from "@/service/mockSampleAccount";

import { MOCK_SUBSCRIPTION_CATEGORIES, mockSubscribedShops } from "./mySubscriptionData";
import type { MySubscriptionPort, SubscribedShop } from "./mySubscriptionPort";

/** 계정별 구독 목록 (개발 서버가 켜져 있는 동안 남는다) */
const shared = globalThis as typeof globalThis & {
  __livepickMySubscriptionStoreV2?: Map<string, SubscribedShop[]>;
};

function list(accountUuid: string) {
  shared.__livepickMySubscriptionStoreV2 ??= new Map();
  const store = shared.__livepickMySubscriptionStoreV2;
  if (!store.has(accountUuid))
    store.set(accountUuid, hasMockSamples(accountUuid) ? mockSubscribedShops(Date.now()) : []);
  return store.get(accountUuid)!;
}

/** 진짜 구독 취소 뒤 가짜 목록에서도 빼려고 따로 둔다 */
export function removeMockSubscription(accountUuid: string, shopUuid: string) {
  const items = list(accountUuid);
  shared.__livepickMySubscriptionStoreV2!.set(
    accountUuid,
    items.filter((shop) => shop.shopUuid !== shopUuid)
  );
}

export const mySubscriptionMock: MySubscriptionPort = {
  async getMySubscriptions(viewer) {
    return mockOk([...list(viewer.accountUuid)]);
  },
  async getCategories() {
    return mockOk(MOCK_SUBSCRIPTION_CATEGORIES);
  },
  async unsubscribe(viewer, shopUuid) {
    removeMockSubscription(viewer.accountUuid, shopUuid);
    return mockOk(null);
  },
};
