import type { ShopViewer } from "@/lib/shop/shopViewer";
import { toIso } from "@/lib/user/mypageFormat";
import { gatewayClient } from "@/service/gatewayClient";
import type { ApiResponse } from "@/types/response/apiResponse";

import type { ShopCoupon, ShopCouponPort } from "./shopCouponPort";

/** coupon-service ClaimableShopCouponResponse */
type ClaimableResponse = Omit<ShopCoupon, "tagLabel" | "sideNote" | "footNote" | "subscriberOnly">;

function auth(viewer: ShopViewer | null) {
  return viewer?.accessToken ? { Authorization: `Bearer ${viewer.accessToken}` } : undefined;
}

/** 진짜 coupon-service (ShopCouponController · UserCouponClaimController) */
export const shopCouponApi: ShopCouponPort = {
  async getCoupons(viewer, shopUuid) {
    const response = await gatewayClient.get<ClaimableResponse[]>(
      `/api/v1/coupons/shops/${encodeURIComponent(shopUuid)}`,
      { headers: auth(viewer) }
    );
    return {
      ...response,
      data: response.data
        ? response.data.map((coupon) => ({
            ...coupon,
            endAt: toIso(coupon.endAt) ?? coupon.endAt,
            // 디자인 전용 값은 백엔드에 없다
            tagLabel: "STORE COUPON",
            sideNote: null,
            footNote: null,
            subscriberOnly: false,
          }))
        : null,
    };
  },

  async claim(viewer, _shopUuid, shopCouponIds) {
    const claimed: string[] = [];
    let failed: ApiResponse<string[]> | null = null;
    // 한 장씩 받는 API 라 차례로 부른다. 일부가 실패해도 받은 것은 돌려준다
    for (const shopCouponId of shopCouponIds) {
      const response = await gatewayClient.post<{ userCouponId: string }>(
        `/api/v1/shop-coupons/${encodeURIComponent(shopCouponId)}/claims`,
        undefined,
        { headers: auth(viewer) }
      );
      if (response.data) claimed.push(shopCouponId);
      else failed = { ...response, data: null };
    }
    if (claimed.length === 0 && failed) return failed;
    return { status: 201, code: "CLIENT2000", message: "", data: claimed, errors: null };
  },
};
