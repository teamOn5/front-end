import { gatewayClient } from "@/service/gatewayClient";
import type { PageResult } from "@/types/response/pageResult";

import type { AdminCoupon, AdminCouponPort } from "./adminCouponPort";

export const adminCouponApi: AdminCouponPort = {
  getCoupons(accessToken, query) {
    return gatewayClient.get<PageResult<AdminCoupon>>("/api/v1/admin/coupons", {
      params: query,
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
    });
  },
};
