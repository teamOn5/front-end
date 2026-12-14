import {
  COUPON_LIMITS,
  type CouponCreateBody,
  type CouponType,
} from "@/service/coupon/manage/couponManagePort";

import { parseAmount } from "./productRules";

/** 화면 입력값. 일시는 datetime-local 값이고 한국 시각으로 본다 */
export type CouponDraft = {
  couponName: string;
  discountAmount: string;
  minimumOrderAmount: string;
  usableFrom: string;
  usableUntil: string;
  isActive: boolean;
  /** 일반 쿠폰(기본) · 라이브 쿠폰 (라이브에 연결해 방송 중에만 받는다) */
  couponType?: CouponType;
  /** 라이브 쿠폰 공개 조건: 이 시청자 수를 넘으면 공개 (비우면 방송 시작부터 공개) */
  unlockViewerCount?: string;
};

export type CouponDraftErrors = Partial<
  Record<
    | "couponName"
    | "discountAmount"
    | "minimumOrderAmount"
    | "usableFrom"
    | "usableUntil"
    | "unlockViewerCount",
    string
  >
>;

/** datetime-local(한국 시각) → ms */
export function kstInputTime(value: string) {
  return value ? Date.parse(`${value.slice(0, 16)}:00+09:00`) : Number.NaN;
}

/** ms → datetime-local 값 (한국 시각) */
export function toKstInput(time: number) {
  return new Date(time + 9 * 3_600_000).toISOString().slice(0, 16);
}

export function validateCouponDraft(draft: CouponDraft, now: number): CouponDraftErrors {
  const errors: CouponDraftErrors = {};
  const name = draft.couponName.trim();
  if (!name) errors.couponName = "쿠폰명을 입력해 주세요.";
  else if (name.length > COUPON_LIMITS.nameMax)
    errors.couponName = `쿠폰명은 ${COUPON_LIMITS.nameMax}자 이하로 입력해 주세요.`;

  const amount = parseAmount(draft.discountAmount);
  if (!draft.discountAmount.trim()) errors.discountAmount = "할인 금액을 입력해 주세요.";
  else if (
    !Number.isFinite(amount) ||
    amount < COUPON_LIMITS.amountMin ||
    amount > COUPON_LIMITS.amountMax
  )
    errors.discountAmount = "할인 금액은 100원 ~ 1,000,000원 사이로 입력해 주세요.";
  else if (amount % 10 !== 0) errors.discountAmount = "할인 금액은 10원 단위로 입력해 주세요.";

  const minimum = parseAmount(draft.minimumOrderAmount);
  if (!draft.minimumOrderAmount.trim())
    errors.minimumOrderAmount = "최소 주문 금액을 입력해 주세요.";
  else if (!Number.isFinite(minimum) || minimum > COUPON_LIMITS.minimumOrderMax)
    errors.minimumOrderAmount = "최소 주문 금액을 숫자로 입력해 주세요.";
  else if (Number.isFinite(amount) && minimum < amount)
    errors.minimumOrderAmount = "최소 주문 금액은 할인 금액보다 크거나 같아야 해요.";

  const from = kstInputTime(draft.usableFrom);
  const until = kstInputTime(draft.usableUntil);
  if (Number.isNaN(from)) errors.usableFrom = "사용 시작 일시를 골라 주세요.";
  if (Number.isNaN(until)) errors.usableUntil = "사용 종료 일시를 골라 주세요.";
  else if (!Number.isNaN(from) && until <= from)
    errors.usableUntil = "종료 일시는 시작 일시보다 뒤여야 해요.";
  else if (until <= now) errors.usableUntil = "종료 일시는 지금 이후여야 해요.";

  if (draft.couponType === "LIVE" && draft.unlockViewerCount?.trim()) {
    const viewers = parseAmount(draft.unlockViewerCount);
    if (!Number.isInteger(viewers) || viewers < 1 || viewers > COUPON_LIMITS.unlockViewerMax)
      errors.unlockViewerCount = `공개 시청자 수는 1 ~ ${COUPON_LIMITS.unlockViewerMax.toLocaleString("ko-KR")}명 사이로 입력해 주세요.`;
  }
  return errors;
}

/** 확인을 통과한 입력값 → COUPON-01 요청 본문 (다운로드 기간 = 사용 유효기간) */
export function toCouponCreateBody(draft: CouponDraft, shopUuid: string): CouponCreateBody {
  const startAt = `${draft.usableFrom.slice(0, 16)}:00`;
  const endAt = `${draft.usableUntil.slice(0, 16)}:59`;
  return {
    shopId: shopUuid,
    couponType: draft.couponType ?? "GENERAL",
    // 백엔드는 라이브 쿠폰에 공개 조건을 꼭 요구한다 (0 = 방송 시작부터 공개). 일반 쿠폰은 null
    unlockViewerCount:
      draft.couponType === "LIVE" ? parseAmount(draft.unlockViewerCount?.trim() || "0") : null,
    couponName: draft.couponName.trim(),
    couponDescription: null,
    discountType: "FIXED",
    discountAmount: parseAmount(draft.discountAmount),
    minimumOrderAmount: parseAmount(draft.minimumOrderAmount),
    totalQuantity: null,
    perUserLimit: 1,
    startAt,
    endAt,
    isActive: draft.isActive,
    usableUntil: endAt,
  };
}
