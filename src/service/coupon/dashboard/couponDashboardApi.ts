import { toIso } from "@/lib/user/mypageFormat";
import { gatewayClient } from "@/service/gatewayClient";
import type { PageResult } from "@/types/response/pageResult";

import type { CouponDashboardPort } from "./couponDashboardPort";

/** ShopCouponSummaryResponse 중 쓰는 값 */
type SummaryResponse = {
  shopCouponId: string;
  couponName: string;
  totalQuantity: number | null;
  issuedQuantity: number;
  endAt: string | null;
};

/** 진짜 coupon-service: GET /api/v1/seller/coupons/shops/{shopId}?status=ISSUING */
export const couponDashboardApi: CouponDashboardPort = {
  async getActiveCoupons({ shopUuid, accessToken }) {
    const response = await gatewayClient.get<PageResult<SummaryResponse>>(
      `/api/v1/seller/coupons/shops/${encodeURIComponent(shopUuid)}`,
      {
        params: { status: "ISSUING", page: 0, size: 100 },
        headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
      }
    );
    return {
      ...response,
      data: response.data
        ? response.data.content.map((coupon) => ({
            couponId: coupon.shopCouponId,
            name: coupon.couponName,
            issuedCount: coupon.issuedQuantity,
            totalCount: coupon.totalQuantity,
            endsAt: toIso(coupon.endAt),
          }))
        : null,
    };
  },
};
