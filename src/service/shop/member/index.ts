import { apiMode } from "@/lib/apiMode";

import { shopMemberApi } from "./shopMemberApi";
import { shopMemberMock } from "./shopMemberMock";
import type { ShopMemberPort } from "./shopMemberPort";

/**
 * shop-service 에 직원 목록·초대코드 API(SHOP-22~25)가 생기면 true 로 바꾼다.
 * 그 전까지는 API_MODE=api 여도 가짜 데이터를 쓴다.
 */
const SHOP_MEMBER_API_READY = false;

export function shopMemberService(): ShopMemberPort {
  return apiMode() === "api" && SHOP_MEMBER_API_READY ? shopMemberApi : shopMemberMock;
}
