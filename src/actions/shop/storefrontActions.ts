"use server";

import type { ActionResult } from "@/lib/media/mediaTypes";
import { readShopViewer } from "@/lib/shop/shopViewer";
import { shopCouponService } from "@/service/coupon/shop";
import { shopSubscriptionService } from "@/service/shop/subscription";
import type { ShopSubscription } from "@/service/shop/subscription/shopSubscriptionPort";

/** 비회원은 구독·쿠폰 받기를 절대 할 수 없다 (화면에서 막고, 여기서 한 번 더 막는다) */
const LOGIN_REQUIRED = "로그인한 회원만 이용할 수 있어요.";

/** USER-SHOP-01 내 구독 여부 (비회원 · 조회 실패는 false) */
export async function getShopSubscribedAction(shopUuid: string): Promise<boolean> {
  const viewer = await readShopViewer();
  if (!viewer) return false;
  const response = await shopSubscriptionService().getMySubscription(viewer, shopUuid);
  return response.data?.isActive === true;
}

/** USER-SHOP-02 구독 / USER-SHOP-03 구독 취소 */
export async function toggleShopSubscriptionAction(
  shopUuid: string,
  subscribe: boolean
): Promise<ActionResult<ShopSubscription>> {
  const viewer = await readShopViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const service = shopSubscriptionService();
  const response = subscribe
    ? await service.subscribe(viewer, shopUuid)
    : await service.unsubscribe(viewer, shopUuid);
  if (!response.data) {
    return {
      ok: false,
      message: response.message || (subscribe ? "구독하지 못했어요." : "구독을 취소하지 못했어요."),
    };
  }
  return { ok: true, data: response.data };
}

/**
 * 스토어 쿠폰 받기 → 새로 받은 쿠폰 id 목록
 * - 비회원 불가
 * - 구독자 전용 쿠폰은 구독 중일 때만
 * - 품절·이미 받은 쿠폰은 건너뛴다
 */
export async function claimShopCouponsAction(
  shopUuid: string,
  shopCouponIds: string[]
): Promise<ActionResult<string[]>> {
  const viewer = await readShopViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };

  const [coupons, subscription] = await Promise.all([
    shopCouponService().getCoupons(viewer, shopUuid),
    shopSubscriptionService().getMySubscription(viewer, shopUuid),
  ]);
  if (!coupons.data) return { ok: false, message: coupons.message || "쿠폰을 불러오지 못했어요." };
  const subscribed = subscription.data?.isActive === true;
  const wanted = new Set(shopCouponIds);
  const targets = coupons.data.filter((coupon) => wanted.has(coupon.shopCouponId));
  if (targets.some((coupon) => coupon.subscriberOnly) && !subscribed && targets.length === 1) {
    return { ok: false, message: "구독자 전용 쿠폰이에요. 스토어를 구독하면 받을 수 있어요." };
  }
  const claimable = targets
    .filter((coupon) => !coupon.soldOut && !coupon.isClaimed)
    .filter((coupon) => subscribed || !coupon.subscriberOnly)
    .map((coupon) => coupon.shopCouponId);
  if (claimable.length === 0) return { ok: false, message: "받을 수 있는 쿠폰이 없어요." };

  const response = await shopCouponService().claim(viewer, shopUuid, claimable);
  if (!response.data) return { ok: false, message: response.message || "쿠폰을 받지 못했어요." };
  return { ok: true, data: response.data };
}
