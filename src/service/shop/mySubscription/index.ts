import { shopApiMode } from "@/lib/apiMode";

import { mySubscriptionApi } from "./mySubscriptionApi";
import { mySubscriptionMock, removeMockSubscription } from "./mySubscriptionMock";
import type { MySubscriptionPort } from "./mySubscriptionPort";

/** 목록 · 구독 취소는 shop-service 에 있다. 카테고리 필터는 category-service 연동 전이라 가짜 */
const READY = { list: true, categories: false, unsubscribe: true };

export function mySubscriptionService(): MySubscriptionPort {
  const api = shopApiMode() === "api";
  const pick = <K extends keyof MySubscriptionPort>(
    key: K,
    ready: boolean
  ): MySubscriptionPort[K] => (api && ready ? mySubscriptionApi[key] : mySubscriptionMock[key]);
  return {
    getMySubscriptions: pick("getMySubscriptions", READY.list),
    getCategories: pick("getCategories", READY.categories),
    async unsubscribe(viewer, shopUuid) {
      const response = await pick("unsubscribe", READY.unsubscribe)(viewer, shopUuid);
      // 목록은 아직 가짜라서, 진짜로 취소했으면 가짜 목록에서도 뺀다
      if (
        api &&
        READY.unsubscribe &&
        !READY.list &&
        response.status >= 200 &&
        response.status < 300
      ) {
        removeMockSubscription(viewer.accountUuid, shopUuid);
      }
      return response;
    },
  };
}
