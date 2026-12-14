import { withFallback } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";

import { myCouponApi } from "./myCouponApi";
import { myCouponMock } from "./myCouponMock";
import type { MyCouponPort } from "./myCouponPort";

/** API_MODE=api 면 진짜 coupon-service, 아니면 가짜 데이터 */
export function myCouponService(): MyCouponPort {
  return apiMode() === "api"
    ? withFallback(myCouponApi, myCouponMock, ["getSavings"])
    : myCouponMock;
}
