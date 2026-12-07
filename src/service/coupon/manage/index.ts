import { apiMode } from "@/lib/apiMode";

import { couponManageApi } from "./couponManageApi";
import { couponManageMock } from "./couponManageMock";
import type { CouponManagePort } from "./couponManagePort";

/**
 * 게이트웨이에 판매자 쿠폰 경로(/api/v1/seller/shops/{shopId}/coupons, /api/v1/seller/coupons)가 열리고
 * COUPON-01 등록이 완성되면 true 로 바꾼다. 그 전까지는 API_MODE=api 여도 가짜 데이터를 쓴다.
 */
const COUPON_MANAGE_API_READY = false;

export function couponManageService(): CouponManagePort {
  return apiMode() === "api" && COUPON_MANAGE_API_READY ? couponManageApi : couponManageMock;
}
