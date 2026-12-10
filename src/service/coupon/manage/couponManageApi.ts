import { gatewayClient } from "@/service/gatewayClient";
import type { ApiResponse } from "@/types/response/apiResponse";
import type { PageResult } from "@/types/response/pageResult";

import type { CouponManagePort, ShopCoupon } from "./couponManagePort";

function auth(accessToken: string | null) {
  return { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined };
}

const shopCoupons = (shopUuid: string) =>
  `/api/v1/seller/coupons/shops/${encodeURIComponent(shopUuid)}`;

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

/** 진짜 coupon-service (SellerShopCouponController) */
export const couponManageApi: CouponManagePort = {
  async getCoupons({ shopUuid, accessToken }, page, size) {
    const response = await gatewayClient.get<PageResult<CouponResponse>>(
      `${shopCoupons(shopUuid)}?page=${page}&size=${size}`,
      auth(accessToken)
    );
    const data = response.data
      ? { ...response.data, content: response.data.content.map(toCoupon) }
      : null;
    return { ...response, data } as ApiResponse<PageResult<ShopCoupon>>;
  },

  async createCoupon({ accessToken }, body) {
    // 쇼핑몰 ID 는 경로로 보낸다. isActive · usableUntil 은 백엔드 요청에 없다
    const response = await gatewayClient.post<CouponResponse>(
      shopCoupons(body.shopId),
      {
        couponName: body.couponName,
        couponDescription: body.couponDescription,
        couponType: body.couponType,
        discountType: body.discountType,
        discountAmount: body.discountAmount,
        minimumOrderAmount: body.minimumOrderAmount,
        unlockViewerCount: body.unlockViewerCount,
        totalQuantity: body.totalQuantity,
        perUserLimit: body.perUserLimit,
        startAt: body.startAt,
        endAt: body.endAt,
      },
      auth(accessToken)
    );
    return { ...response, data: response.data ? toCoupon(response.data) : null };
  },
};
