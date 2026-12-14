import { API_FALLBACK, readsFallback } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";

import { shopCouponApi } from "./shopCouponApi";
import { sellerMadeCoupons, shopCouponMock } from "./shopCouponMock";
import type { ShopCouponPort } from "./shopCouponPort";

/** 서버 등록에 실패해 프론트가 보관 중인 판매자 쿠폰도 회원 목록에 보여 준다 */
function withSellerMade(port: ShopCouponPort): ShopCouponPort {
  if (!API_FALLBACK) return port;
  return {
    async getCoupons(viewer, shopUuid) {
      const response = await port.getCoupons(viewer, shopUuid);
      const made = sellerMadeCoupons(shopUuid, new Set());
      if (!response.data || made.length === 0) return response;
      const ids = new Set(response.data.map((coupon) => coupon.shopCouponId));
      const added = made.filter((coupon) => !ids.has(coupon.shopCouponId));
      return { ...response, data: [...added, ...response.data] };
    },
    async claim(viewer, shopUuid, shopCouponIds) {
      const made = new Set(
        sellerMadeCoupons(shopUuid, new Set()).map((coupon) => coupon.shopCouponId)
      );
      return shopCouponIds.every((id) => made.has(id))
        ? shopCouponMock.claim(viewer, shopUuid, shopCouponIds)
        : port.claim(viewer, shopUuid, shopCouponIds);
    },
  };
}

/** API_MODE=api 면 진짜 coupon-service 목록·받기, 아니면 가짜 데이터 */
export function shopCouponService(): ShopCouponPort {
  return apiMode() === "api"
    ? withSellerMade(readsFallback(shopCouponApi, shopCouponMock))
    : shopCouponMock;
}
