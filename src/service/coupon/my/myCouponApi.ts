import { toIso } from "@/lib/user/mypageFormat";
import type { UserViewer } from "@/lib/user/userViewer";
import { gatewayClient } from "@/service/gatewayClient";
import { unsupported } from "@/service/unsupported";
import type { PageResult } from "@/types/response/pageResult";

import type { MyCoupon, MyCouponPort } from "./myCouponPort";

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
  /** orderAmount 없이 부르면 null */
  usable: boolean | null;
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
    usable: coupon.usable ?? coupon.status === "ISSUED",
    expectedDiscountAmount: coupon.expectedDiscountAmount,
  };
}

export const myCouponApi: MyCouponPort = {
  async getMyCoupons(viewer, query) {
    const response = await gatewayClient.get<PageResult<UserCouponSummaryResponse>>(
      "/api/v1/coupons/me",
      { params: query, headers: auth(viewer) }
    );
    if (!response.data) return { ...response, data: null };
    return {
      ...response,
      data: { ...response.data, content: response.data.content.map(toCoupon) },
    };
  },
  async getSavings() {
    return unsupported("절약 금액 조회는 아직 서버에 준비되지 않았어요.");
  },
};
