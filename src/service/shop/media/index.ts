import { readsFallback } from "@/lib/apiFallback";
import { shopApiMode } from "@/lib/apiMode";

import { shopMediaApi } from "./shopMediaApi";
import { shopMediaMock } from "./shopMediaMock";
import type { ShopMediaPort } from "./shopMediaPort";

/** API_MODE 에 맞는 쇼핑몰 파일 업로드 구현 */
export function shopMediaService(): ShopMediaPort {
  return shopApiMode() === "api" ? readsFallback(shopMediaApi, shopMediaMock) : shopMediaMock;
}
