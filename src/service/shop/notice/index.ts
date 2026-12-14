import { readsFallback } from "@/lib/apiFallback";
import { shopApiMode } from "@/lib/apiMode";

import { shopNoticeApi } from "./shopNoticeApi";
import { shopNoticeMock } from "./shopNoticeMock";
import type { ShopNoticePort } from "./shopNoticePort";

/** API_MODE=api 면 진짜 shop-service(SHOP-17~21), 아니면 가짜 저장소. 판매자 데이터라 캐시하지 않는다 */
export function shopNoticeService(): ShopNoticePort {
  return shopApiMode() === "api" ? readsFallback(shopNoticeApi, shopNoticeMock) : shopNoticeMock;
}
