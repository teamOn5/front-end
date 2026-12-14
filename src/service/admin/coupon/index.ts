import { readsFallback } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";

import { adminCouponApi } from "./adminCouponApi";
import { adminCouponMock } from "./adminCouponMock";
import type { AdminCouponPort } from "./adminCouponPort";

export function adminCouponService(): AdminCouponPort {
  return apiMode() === "api" ? readsFallback(adminCouponApi, adminCouponMock) : adminCouponMock;
}
