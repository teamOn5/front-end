"use server";

import type { ActionResult } from "@/lib/media/mediaTypes";
import {
  toCouponCreateBody,
  validateCouponDraft,
  type CouponDraft,
} from "@/lib/seller/couponRules";
import { requireShopMember } from "@/lib/seller/ownerAccess";
import { couponManageService } from "@/service/coupon/manage";
import type { ShopCoupon } from "@/service/coupon/manage/couponManagePort";

/** COUPON-01 쿠폰 등록 → 최신 목록 (COUPON-02) */
export async function createCouponAction(
  shopUuid: string,
  draft: CouponDraft
): Promise<ActionResult<{ created: ShopCoupon; coupons: ShopCoupon[] }>> {
  const member = await requireShopMember(shopUuid);
  if (!member.ok) return member;
  // 화면 검사를 건너뛴 요청 대비 서버에서 한 번 더 확인
  const errors = Object.values(validateCouponDraft(draft, Date.now()));
  if (errors.length > 0) return { ok: false, message: errors[0] ?? "입력값을 확인해 주세요." };

  const request = { shopUuid, accessToken: member.accessToken };
  const service = couponManageService();
  const created = await service.createCoupon(request, toCouponCreateBody(draft, shopUuid));
  if (!created.data) return { ok: false, message: created.message || "쿠폰을 등록하지 못했어요." };
  const list = await service.getCoupons(request, 0, 100);
  return {
    ok: true,
    data: { created: created.data, coupons: list.data?.content ?? [created.data] },
  };
}
