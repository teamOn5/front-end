import { gatewayClient } from "@/service/gatewayClient";
import type { ApiResponse } from "@/types/response/apiResponse";
import type { PageResult } from "@/types/response/pageResult";

import type { CouponManagePort, ShopCoupon } from "./couponManagePort";

function auth(accessToken: string | null) {
  return { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined };
}

/** 백엔드 응답 (BigDecimal 은 숫자로 온다. 프론트 먼저 필드는 없을 수 있다) */
type CouponResponse = Omit<ShopCoupon, "usableUntil" | "createdAt"> &
  Partial<Pick<ShopCoupon, "usableUntil" | "createdAt">>;

function toCoupon(coupon: CouponResponse): ShopCoupon {
  return {
    ...coupon,
    usableUntil: coupon.usableUntil ?? coupon.endAt,
    createdAt: coupon.createdAt ?? null,
  };
}

/** 진짜 coupon-service (COUPON-01, 02) */
export const couponManageApi: CouponManagePort = {
  async getCoupons({ shopUuid, accessToken }, page, size) {
    const response = await gatewayClient.get<PageResult<CouponResponse>>(
      `/api/v1/seller/shops/${encodeURIComponent(shopUuid)}/coupons?page=${page}&size=${size}`,
      auth(accessToken)
    );
    const data = response.data
      ? { ...response.data, content: response.data.content.map(toCoupon) }
      : null;
    return { ...response, data } as ApiResponse<PageResult<ShopCoupon>>;
  },

  async createCoupon({ accessToken }, body) {
    const response = await gatewayClient.post<CouponResponse>(
      "/api/v1/seller/coupons",
      body,
      auth(accessToken)
    );
    return { ...response, data: response.data ? toCoupon(response.data) : null };
  },
};
