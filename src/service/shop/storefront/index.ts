import { shopApiMode } from "@/lib/apiMode";

import { storefrontApi } from "./storefrontApi";
import { storefrontMock } from "./storefrontMock";
import type { StorefrontPort } from "./storefrontPort";

/** API_MODE=api 면 진짜 shop-service(SHOP-02·12), 아니면 가짜 데이터 */
export function storefrontService(): StorefrontPort {
  return shopApiMode() === "api" ? storefrontApi : storefrontMock;
}
