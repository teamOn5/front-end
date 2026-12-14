import { API_FALLBACK, canFallBack } from "@/lib/apiFallback";

import { couponManageApi } from "./couponManageApi";
import { couponManageMock } from "./couponManageMock";
import type { CouponManagePort } from "./couponManagePort";

/** 서버 등록에 실패해 프론트가 대신 보관하는 쿠폰 (개발 서버가 켜져 있는 동안) */
const shared = globalThis as typeof globalThis & { __livepickStandInCouponV1?: Set<string> };
const standIns = (shared.__livepickStandInCouponV1 ??= new Set());

const port = (shopCouponId: string) =>
  standIns.has(shopCouponId) ? couponManageMock : couponManageApi;

const withStandIn: CouponManagePort = {
  async getCoupons(request, page, size) {
    const real = await couponManageApi.getCoupons(request, page, size);
    if (canFallBack(real)) return couponManageMock.getCoupons(request, page, size);
    if (!real.data || page !== 0 || standIns.size === 0) return real;
    const mock = await couponManageMock.getCoupons(request, 0, 100);
    const mine = mock.data?.content.filter((item) => standIns.has(item.shopCouponId)) ?? [];
    return {
      ...real,
      data: {
        ...real.data,
        content: [...mine, ...real.data.content],
        totalElements: real.data.totalElements + mine.length,
      },
    };
  },
  async createCoupon(request, body) {
    const real = await couponManageApi.createCoupon(request, body);
    if (!canFallBack(real)) return real;
    const made = await couponManageMock.createCoupon(request, body);
    if (!made.data) return real;
    standIns.add(made.data.shopCouponId);
    return made;
  },
  getCoupon: (request, id) => port(id).getCoupon(request, id),
  updateCoupon: (request, id, body) => port(id).updateCoupon(request, id, body),
  deleteCoupon: (request, id) => port(id).deleteCoupon(request, id),
};

export const couponManageWithFallback: CouponManagePort = API_FALLBACK
  ? withStandIn
  : couponManageApi;
