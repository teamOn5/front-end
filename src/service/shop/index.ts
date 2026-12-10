import { shopApiMode } from "@/lib/apiMode";

import { shopApi } from "./shopApi";
import { shopMock } from "./shopMock";
import type { ShopPort } from "./shopPort";

/** SHOP_API_MODE(없으면 API_MODE)=api 면 진짜 shop-service, 아니면 가짜 데이터 */
export function shopService(): ShopPort {
  return shopApiMode() === "api" ? shopApi : shopMock;
}
