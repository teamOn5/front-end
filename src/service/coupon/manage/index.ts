import { apiMode } from "@/lib/apiMode";

import { couponManageMock } from "./couponManageMock";
import { couponManageWithFallback } from "./couponManageWithFallback";
import type { CouponManagePort } from "./couponManagePort";

/** API_MODE=api 면 진짜 coupon-service (게이트웨이 /api/v1/seller/coupons/**) */
export function couponManageService(): CouponManagePort {
  return apiMode() === "api" ? couponManageWithFallback : couponManageMock;
}
