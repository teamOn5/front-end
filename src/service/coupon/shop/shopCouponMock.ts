import { madeCouponsOf } from "@/service/coupon/manage/couponManageMock";
import { mockOk } from "@/service/mockOk";

import { seedShopCoupons } from "./shopCouponData";
import type { ShopCoupon, ShopCouponPort } from "./shopCouponPort";

/** (임시) 받은 쿠폰 기록: 계정 + 쇼핑몰 → 쿠폰 id 들. 개발 서버가 켜져 있는 동안 남는다 */
const shared = globalThis as typeof globalThis & {
  __livepickShopCouponClaimsV1?: Map<string, Set<string>>;
};
shared.__livepickShopCouponClaimsV1 ??= new Map();
const claims = shared.__livepickShopCouponClaimsV1;

function claimedOf(accountUuid: string, shopUuid: string) {
  const key = `${accountUuid}::${shopUuid}`;
  let set = claims.get(key);
  if (!set) {
    set = new Set();
    claims.set(key, set);
  }
  return set;
}

/** 예시 쿠폰 앞에 판매자가 새로 만든 쿠폰을 붙인다 */
export function sellerMadeCoupons(shopUuid: string, claimed: Set<string>): ShopCoupon[] {
  return madeCouponsOf(shopUuid).map((coupon) => ({
    shopCouponId: coupon.shopCouponId,
    couponName: coupon.couponName,
    couponDescription: null,
    discountType: coupon.discountType,
    discountAmount: coupon.discountAmount,
    discountRate: coupon.discountRate,
    maxDiscountAmount: coupon.maxDiscountAmount,
    minimumOrderAmount: coupon.minimumOrderAmount,
    endAt: new Date(coupon.endAtTime).toISOString(),
    soldOut: false,
    isClaimed: claimed.has(coupon.shopCouponId),
    tagLabel: "NEW",
    sideNote: null,
    footNote: null,
    subscriberOnly: false,
  }));
}

export const shopCouponMock: ShopCouponPort = {
  async getCoupons(viewer, shopUuid) {
    const claimed = viewer ? claimedOf(viewer.accountUuid, shopUuid) : new Set<string>();
    return mockOk([
      ...sellerMadeCoupons(shopUuid, claimed),
      ...seedShopCoupons(Date.now()).map((coupon) => ({
        ...coupon,
        isClaimed: claimed.has(coupon.shopCouponId),
      })),
    ]);
  },

  async claim(viewer, shopUuid, shopCouponIds) {
    const known = new Set(
      [...seedShopCoupons(Date.now()), ...sellerMadeCoupons(shopUuid, new Set())].map(
        (coupon) => coupon.shopCouponId
      )
    );
    const claimed = claimedOf(viewer.accountUuid, shopUuid);
    const added = shopCouponIds.filter((id) => known.has(id) && !claimed.has(id));
    added.forEach((id) => claimed.add(id));
    return mockOk(added);
  },
};
