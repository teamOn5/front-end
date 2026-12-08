import { apiMode } from "@/lib/apiMode";

import { myCouponApi } from "./myCouponApi";
import { myCouponMock } from "./myCouponMock";
import type { MyCouponPort } from "./myCouponPort";

/** 백엔드가 준비된 기능만 true. false 면 API_MODE=api 여도 가짜를 쓴다 */
const READY = { coupons: true, savings: false };

export function myCouponService(): MyCouponPort {
  const api = apiMode() === "api";
  const pick = <K extends keyof MyCouponPort>(key: K, ready: boolean): MyCouponPort[K] =>
    api && ready ? myCouponApi[key] : myCouponMock[key];
  return {
    getMyCoupons: pick("getMyCoupons", READY.coupons),
    getSavings: pick("getSavings", READY.savings),
  };
}
