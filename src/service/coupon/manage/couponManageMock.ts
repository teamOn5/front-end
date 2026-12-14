import { randomUUID } from "node:crypto";

import { mockOk } from "@/service/mockOk";
import type { ApiResponse } from "@/types/response/apiResponse";

import type {
  CouponManagePort,
  ShopCoupon,
  ShopCouponDetail,
  ShopCouponStatus,
} from "./couponManagePort";

/**
 * 가짜 저장소 (쇼핑몰마다 일반 쿠폰 3개 + 라이브 쿠폰 3개). 개발 서버가 켜져 있는 동안 등록한 쿠폰이 남는다.
 * 화면(라우트)마다 모듈이 따로 올라올 수 있어서 globalThis 에 하나만 둔다.
 */
type StoredCoupon = Omit<ShopCoupon, "status"> & {
  isActive: boolean;
  couponDescription?: string | null;
  perUserLimit?: number;
};

const shared = globalThis as typeof globalThis & {
  __livepickShopCouponStoreV2?: Map<string, StoredCoupon[]>;
};
shared.__livepickShopCouponStoreV2 ??= new Map();
const store = shared.__livepickShopCouponStoreV2;

/** 화면에서 새로 만든 쿠폰 id (예시 데이터와 구분) */
const made = globalThis as typeof globalThis & { __livepickMadeCouponV1?: Set<string> };
const madeIds = (made.__livepickMadeCouponV1 ??= new Set<string>());

/** 판매자가 방금 만든 쿠폰 중 지금 받을 수 있는 것 (회원 화면용) */
export function madeCouponsOf(shopUuid: string) {
  const now = Date.now();
  return couponsOf(shopUuid)
    .filter((coupon) => madeIds.has(coupon.shopCouponId) && coupon.couponType === "GENERAL")
    .map((coupon) => ({ ...withStatus(coupon, now), endAtTime: kstTime(coupon.endAt) }))
    .filter((coupon) => coupon.status === "ISSUING");
}

const DAY = 86_400_000;

/** 한국 시각 LocalDateTime 문자열 (시간대 없음) */
function kstLocal(time: number, hhmm: "00:00" | "23:59") {
  const date = new Date(time + 9 * 3_600_000).toISOString().slice(0, 10);
  return `${date}T${hhmm}:${hhmm === "23:59" ? "59" : "00"}`;
}

function kstTime(local: string) {
  return new Date(`${local}+09:00`).getTime();
}

function seed(now: number): StoredCoupon[] {
  const coupon = (
    name: string,
    amount: number,
    minimumOrder: number,
    startDays: number,
    endDays: number,
    usableDays: number,
    createdDays: number,
    live?: { unlockViewerCount: number | null }
  ): StoredCoupon => ({
    shopCouponId: randomUUID(),
    couponId: randomUUID(),
    couponType: live ? "LIVE" : "GENERAL",
    couponName: name,
    discountType: "FIXED",
    discountAmount: amount,
    discountRate: null,
    maxDiscountAmount: null,
    minimumOrderAmount: minimumOrder,
    unlockViewerCount: live?.unlockViewerCount ?? null,
    totalQuantity: null,
    issuedQuantity: Math.round(amount / 37),
    startAt: kstLocal(now + startDays * DAY, "00:00"),
    endAt: kstLocal(now + endDays * DAY, "23:59"),
    usableUntil: kstLocal(now + usableDays * DAY, "23:59"),
    createdAt: kstLocal(now + createdDays * DAY, "00:00"),
    isActive: true,
  });
  return [
    coupon("연말 감사 5,000원 특별 할인 쿠폰", 5000, 30000, -7, 24, 39, -8),
    coupon("스토어 첫 방문 고객 3,000원 웰컴 쿠폰", 3000, 20000, -21, 10, 25, -22),
    coupon("가을 시즌 오프 10,000원 마감 할인", 10000, 60000, -60, -33, -33, -61),
    // 라이브에 연결하는 라이브 쿠폰 (라이브 생성 화면에서 고른다)
    coupon("라이브 시청 감사 3,000원 쿠폰", 3000, 30000, -3, 30, 45, -4, {
      unlockViewerCount: null,
    }),
    coupon("시청자 500명 돌파 7,000원 쿠폰", 7000, 50000, -3, 30, 45, -4, {
      unlockViewerCount: 500,
    }),
    coupon("라이브 단독 20,000원 할인 쿠폰", 20000, 150000, -2, 30, 45, -3, {
      unlockViewerCount: 1000,
    }),
  ];
}

function couponsOf(shopUuid: string) {
  let list = store.get(shopUuid);
  if (!list) {
    list = seed(Date.now());
    store.set(shopUuid, list);
  }
  return list;
}

/** 백엔드처럼 지금 시각으로 상태를 정한다 */
function withStatus({ isActive, ...coupon }: StoredCoupon, now: number): ShopCoupon {
  let status: ShopCouponStatus = "ISSUING";
  if (!isActive) status = "INACTIVE";
  else if (now < kstTime(coupon.startAt)) status = "SCHEDULED";
  else if (now > kstTime(coupon.endAt)) status = "ENDED";
  return { ...coupon, status };
}

function detailOf(coupon: StoredCoupon): ShopCouponDetail {
  return {
    ...withStatus(coupon, Date.now()),
    couponDescription: coupon.couponDescription ?? null,
    perUserLimit: coupon.perUserLimit ?? 1,
    isActive: coupon.isActive,
  };
}

function notFound<T>(): ApiResponse<T> {
  return {
    status: 404,
    code: "COUPON4041",
    message: "쿠폰을 찾을 수 없습니다.",
    data: null,
    errors: null,
  };
}

export const couponManageMock: CouponManagePort = {
  async getCoupons({ shopUuid }, page, size) {
    const now = Date.now();
    const all = couponsOf(shopUuid).map((coupon) => withStatus(coupon, now));
    const totalPages = Math.max(1, Math.ceil(all.length / size));
    return mockOk({
      content: all.slice(page * size, (page + 1) * size),
      page,
      size,
      totalElements: all.length,
      totalPages,
      hasNext: page < totalPages - 1,
    });
  },

  async createCoupon({ shopUuid }, body) {
    const now = Date.now();
    const stored: StoredCoupon = {
      shopCouponId: randomUUID(),
      couponId: randomUUID(),
      couponType: body.couponType,
      couponName: body.couponName,
      discountType: body.discountType,
      discountAmount: body.discountAmount,
      discountRate: null,
      maxDiscountAmount: null,
      minimumOrderAmount: body.minimumOrderAmount,
      unlockViewerCount: body.couponType === "LIVE" ? body.unlockViewerCount : null,
      totalQuantity: body.totalQuantity,
      issuedQuantity: 0,
      startAt: body.startAt,
      endAt: body.endAt,
      usableUntil: body.usableUntil,
      createdAt: new Date(now + 9 * 3_600_000).toISOString().slice(0, 19),
      isActive: body.isActive,
    };
    couponsOf(shopUuid).unshift(stored);
    madeIds.add(stored.shopCouponId);
    return { ...mockOk(withStatus(stored, now)), status: 201 };
  },

  async getCoupon({ shopUuid }, shopCouponId) {
    const found = couponsOf(shopUuid).find((item) => item.shopCouponId === shopCouponId);
    return found ? mockOk(detailOf(found)) : notFound();
  },

  async updateCoupon({ shopUuid }, shopCouponId, { active, ...body }) {
    const found = couponsOf(shopUuid).find((item) => item.shopCouponId === shopCouponId);
    if (!found) return notFound();
    Object.assign(found, body);
    if (active !== undefined) found.isActive = active;
    if (body.endAt) found.usableUntil = body.endAt;
    return mockOk(detailOf(found));
  },

  async deleteCoupon({ shopUuid }, shopCouponId) {
    const list = couponsOf(shopUuid);
    const index = list.findIndex((item) => item.shopCouponId === shopCouponId);
    if (index < 0) return notFound();
    list.splice(index, 1);
    return mockOk(null);
  },
};
