import { toIso } from "@/lib/user/mypageFormat";
import type { UserViewer } from "@/lib/user/userViewer";
import { gatewayClient } from "@/service/gatewayClient";
import type { PageResult } from "@/types/response/pageResult";

import type { MyCoupon, MyCouponPort, MyCouponSavings } from "./myCouponPort";

/** coupon-service UserCouponController GET /api/v1/coupons/me */
type UserCouponSummaryResponse = {
  userCouponId: string;
  shopId: string | null;
  couponName: string;
  discountType: "FIXED" | "PERCENT";
  discountAmount: number | null;
  discountRate: number | null;
  maxDiscountAmount: number | null;
  minimumOrderAmount: number | null;
  status: MyCoupon["status"];
  issuedAt: string;
  expiresAt: string | null;
  usable: boolean;
  expectedDiscountAmount: number | null;
};

function auth({ accessToken }: UserViewer) {
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;
}

function toCoupon(coupon: UserCouponSummaryResponse): MyCoupon {
  return {
    userCouponId: coupon.userCouponId,
    shopId: coupon.shopId,
    shopName: null,
    couponName: coupon.couponName,
    couponType: null,
    liveId: null,
    discountType: coupon.discountType,
    discountAmount: coupon.discountAmount,
    discountRate: coupon.discountRate,
    maxDiscountAmount: coupon.maxDiscountAmount,
    minimumOrderAmount: coupon.minimumOrderAmount,
    status: coupon.status,
    issuedAt: toIso(coupon.issuedAt) ?? coupon.issuedAt,
    expiresAt: toIso(coupon.expiresAt),
    usable: coupon.usable,
  };
}

export const myCouponApi: MyCouponPort = {
  async getMyCoupons(viewer, { status, page, size }) {
    const response = await gatewayClient.get<PageResult<UserCouponSummaryResponse>>(
      "/api/v1/coupons/me",
      { params: { status, page, size }, headers: auth(viewer) }
    );
    if (!response.data) return { ...response, data: null };
    return {
      ...response,
      data: { ...response.data, content: response.data.content.map(toCoupon) },
    };
  },
  /** (임시 경로) */
  getSavings(viewer) {
    return gatewayClient.get<MyCouponSavings>("/api/v1/coupons/me/savings", {
      headers: auth(viewer),
    });
  },
};
