import { mockOk } from "@/service/mockOk";

import { seedShopCoupons } from "./shopCouponData";
import type { ShopCouponPort } from "./shopCouponPort";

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

export const shopCouponMock: ShopCouponPort = {
  async getCoupons(viewer, shopUuid) {
    const claimed = viewer ? claimedOf(viewer.accountUuid, shopUuid) : new Set<string>();
    return mockOk(
      seedShopCoupons(Date.now()).map((coupon) => ({
        ...coupon,
        isClaimed: claimed.has(coupon.shopCouponId),
      }))
    );
  },

  async claim(viewer, shopUuid, shopCouponIds) {
    const known = new Set(seedShopCoupons(Date.now()).map((coupon) => coupon.shopCouponId));
    const claimed = claimedOf(viewer.accountUuid, shopUuid);
    const added = shopCouponIds.filter((id) => known.has(id) && !claimed.has(id));
    added.forEach((id) => claimed.add(id));
    return mockOk(added);
  },
};
