import { apiMode } from "@/lib/apiMode";
import { mockOk } from "@/service/mockOk";

import { usableShopCoupons } from "./cartCoupons";
import { cartMock, mockCartOf } from "./cartMock";
import type { CartPort } from "./cartPort";

/**
 * 장바구니 백엔드 서비스가 아직 없어 담긴 상품은 가짜 저장소에 둔다.
 * 단, API_MODE=api 에서는 쿠폰만 coupon-service 의 진짜 보유 쿠폰을 쓴다 (주문에 userCouponId 를 보내기 때문).
 */
const cartWithRealCoupons: CartPort = {
  ...cartMock,
  async getCart(viewer) {
    const response = await cartMock.getCart(viewer);
    if (!response.data) return response;
    const shops = await Promise.all(
      response.data.shops.map(async (shop) => {
        const coupons = await usableShopCoupons(viewer, shop);
        const applied = coupons.some((coupon) => coupon.userCouponId === shop.appliedCouponId);
        return { ...shop, coupons, appliedCouponId: applied ? shop.appliedCouponId : null };
      })
    );
    return { ...response, data: { ...response.data, shops } };
  },
  async applyCoupon(viewer, shopId, userCouponId) {
    const shop = mockCartOf(viewer.accountUuid).shops.find((entry) => entry.shopId === shopId);
    if (!shop) return cartMock.applyCoupon(viewer, shopId, userCouponId);
    const usable =
      userCouponId === null ||
      (await usableShopCoupons(viewer, shop)).some(
        (coupon) => coupon.userCouponId === userCouponId
      );
    if (!usable) {
      return {
        status: 400,
        code: "CLIENT4000",
        message: "이 주문에 쓸 수 없는 쿠폰이에요.",
        data: null,
        errors: null,
      };
    }
    shop.appliedCouponId = userCouponId;
    return mockOk(null);
  },
};

export function cartService(): CartPort {
  return apiMode() === "api" ? cartWithRealCoupons : cartMock;
}
