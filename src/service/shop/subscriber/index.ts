import { readsFallback } from "@/lib/apiFallback";
import { shopApiMode } from "@/lib/apiMode";

import { shopSubscriberApi } from "./shopSubscriberApi";
import { shopSubscriberMock } from "./shopSubscriberMock";
import type { ShopSubscriberPort } from "./shopSubscriberPort";

export function shopSubscriberService(): ShopSubscriberPort {
  return shopApiMode() === "api"
    ? readsFallback(shopSubscriberApi, shopSubscriberMock)
    : shopSubscriberMock;
}
