"use server";

import type { ActionResult } from "@/lib/media/mediaTypes";
import {
  toCouponCreateBody,
  validateCouponDraft,
  type CouponDraft,
} from "@/lib/seller/couponRules";
import { requireShopMember } from "@/lib/seller/ownerAccess";
import { couponManageService } from "@/service/coupon/manage";
import type {
  CouponUpdateBody,
  ShopCoupon,
  ShopCouponDetail,
} from "@/service/coupon/manage/couponManagePort";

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

/** COUPON-03 상세 */
export async function getCouponAction(
  shopUuid: string,
  shopCouponId: string
): Promise<ActionResult<ShopCouponDetail>> {
  const member = await requireShopMember(shopUuid);
  if (!member.ok) return member;
  const response = await couponManageService().getCoupon(
    { shopUuid, accessToken: member.accessToken },
    shopCouponId
  );
  if (!response.data) {
    return { ok: false, message: response.message || "쿠폰을 불러오지 못했어요." };
  }
  return { ok: true, data: response.data };
}

/** COUPON-04 수정 → 최신 목록. 수정 가능 여부(기간·수량 규칙)는 백엔드가 판단한다 */
export async function updateCouponAction(
  shopUuid: string,
  shopCouponId: string,
  body: CouponUpdateBody
): Promise<ActionResult<ShopCoupon[]>> {
  const member = await requireShopMember(shopUuid);
  if (!member.ok) return member;
  const request = { shopUuid, accessToken: member.accessToken };
  const service = couponManageService();
  const response = await service.updateCoupon(request, shopCouponId, body);
  if (!response.data) {
    return { ok: false, message: response.message || "쿠폰을 수정하지 못했어요." };
  }
  const list = await service.getCoupons(request, 0, 100);
  if (!list.data) return { ok: false, message: "수정했어요. 새로고침해 목록을 확인해 주세요." };
  return { ok: true, data: list.data.content };
}

/** COUPON-05 삭제 (오너만) */
export async function deleteCouponAction(
  shopUuid: string,
  shopCouponId: string
): Promise<ActionResult<null>> {
  const member = await requireShopMember(shopUuid);
  if (!member.ok) return member;
  if (member.role !== "OWNER") return { ok: false, message: "오너만 삭제할 수 있어요." };
  const response = await couponManageService().deleteCoupon(
    { shopUuid, accessToken: member.accessToken },
    shopCouponId
  );
  if (response.status < 200 || response.status >= 300) {
    return { ok: false, message: response.message || "쿠폰을 삭제하지 못했어요." };
  }
  return { ok: true, data: null };
}
