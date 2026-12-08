import { gatewayClient } from "@/service/gatewayClient";

import { shopCouponMock } from "./shopCouponMock";
import type { ShopCoupon, ShopCouponPort } from "./shopCouponPort";

/** coupon-service ClaimableShopCouponResponse (디자인 전용 값은 없으면 기본값) */
type ClaimableResponse = Omit<ShopCoupon, "tagLabel" | "sideNote" | "footNote" | "subscriberOnly"> &
  Partial<Pick<ShopCoupon, "tagLabel" | "sideNote" | "footNote" | "subscriberOnly">>;

/**
 * 진짜 coupon-service 목록 + (임시) 받기는 가짜 저장소
 * 받기 API 가 생기면 claim 만 바꾸면 된다.
 */
export const shopCouponApi: ShopCouponPort = {
  async getCoupons(viewer, shopUuid) {
    const headers: Record<string, string> = {};
    if (viewer) {
      headers["X-User-Id"] = viewer.accountUuid;
      if (viewer.accessToken) headers.Authorization = `Bearer ${viewer.accessToken}`;
    }
    const response = await gatewayClient.get<ClaimableResponse[]>(
      `/api/v1/coupons/shops/${encodeURIComponent(shopUuid)}`,
      { headers }
    );
    return {
      ...response,
      data: response.data
        ? response.data.map((coupon) => ({
            ...coupon,
            tagLabel: coupon.tagLabel ?? "STORE COUPON",
            sideNote: coupon.sideNote ?? null,
            footNote: coupon.footNote ?? null,
            subscriberOnly: coupon.subscriberOnly ?? false,
          }))
        : null,
    };
  },

  claim: shopCouponMock.claim,
};
