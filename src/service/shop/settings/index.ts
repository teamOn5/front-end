import { readsFallback } from "@/lib/apiFallback";
import { shopApiMode } from "@/lib/apiMode";

import { shopSettingsApi } from "./shopSettingsApi";
import { shopSettingsMock } from "./shopSettingsMock";
import type { ShopSettingsPort } from "./shopSettingsPort";

/** API_MODE=api 면 진짜 shop-service, 아니면 가짜 저장소. 판매자 데이터라 캐시하지 않는다 */
export function shopSettingsService(): ShopSettingsPort {
  return shopApiMode() === "api"
    ? readsFallback(shopSettingsApi, shopSettingsMock)
    : shopSettingsMock;
}
