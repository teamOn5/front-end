import { readsFallback } from "@/lib/apiFallback";
import { shopApiMode } from "@/lib/apiMode";

import { shopMemberApi } from "./shopMemberApi";
import { shopMemberMock } from "./shopMemberMock";
import type { ShopMemberPort } from "./shopMemberPort";

/** shop-service 직원 목록 · 초대코드 API (SellerShopMemberController) 가 있다 */
const SHOP_MEMBER_API_READY = true;

export function shopMemberService(): ShopMemberPort {
  return shopApiMode() === "api" && SHOP_MEMBER_API_READY
    ? readsFallback(shopMemberApi, shopMemberMock)
    : shopMemberMock;
}
