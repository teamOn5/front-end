import { readsFallback } from "@/lib/apiFallback";
import { shopApiMode } from "@/lib/apiMode";

import { shopApplyApi } from "./shopApplyApi";
import { shopApplyMock } from "./shopApplyMock";
import type { ShopApplyPort } from "./shopApplyPort";

/** API_MODE 에 맞는 개설 신청 · 초대 수락 구현 */
export function shopApplyService(): ShopApplyPort {
  return shopApiMode() === "api" ? readsFallback(shopApplyApi, shopApplyMock) : shopApplyMock;
}
