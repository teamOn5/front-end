import { readsFallback } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";

import { couponDashboardApi } from "./couponDashboardApi";
import { couponDashboardMock } from "./couponDashboardMock";
import type { CouponDashboardPort } from "./couponDashboardPort";

/** API_MODE=api 면 진짜 coupon-service 판매자 쿠폰 목록, 아니면 가짜 데이터 */
export function couponDashboardService(): CouponDashboardPort {
  return apiMode() === "api"
    ? readsFallback(couponDashboardApi, couponDashboardMock)
    : couponDashboardMock;
}
