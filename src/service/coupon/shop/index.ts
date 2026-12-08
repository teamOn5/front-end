import { apiMode } from "@/lib/apiMode";

import { shopCouponApi } from "./shopCouponApi";
import { shopCouponMock } from "./shopCouponMock";
import type { ShopCouponPort } from "./shopCouponPort";

/** API_MODE=api 면 coupon-service 목록(받기는 임시 가짜), 아니면 가짜 데이터 */
export function shopCouponService(): ShopCouponPort {
  return apiMode() === "api" ? shopCouponApi : shopCouponMock;
}
