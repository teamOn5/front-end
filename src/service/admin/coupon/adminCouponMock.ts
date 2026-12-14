import { mockOk } from "@/service/mockOk";

import type { AdminCoupon, AdminCouponPort } from "./adminCouponPort";

const coupon = (
  id: string,
  couponName: string,
  couponType: AdminCoupon["couponType"],
  status: AdminCoupon["status"],
  discountAmount: number
): AdminCoupon => ({
  shopCouponId: id,
  couponId: `${id}-policy`,
  shopId: "mock-shop",
  couponType,
  couponName,
  discountType: "FIXED",
  discountAmount,
  discountRate: null,
  maxDiscountAmount: null,
  minimumOrderAmount: 30_000,
  unlockViewerCount: couponType === "LIVE" ? 0 : null,
  totalQuantity: null,
  issuedQuantity: 12,
  startAt: "2026-12-01T00:00:00",
  endAt: "2026-12-31T23:59:59",
  status,
  deletedAt: null,
});

const COUPONS = [
  coupon("admin-coupon-1", "연말 감사 5,000원 할인 쿠폰", "GENERAL", "ISSUING", 5000),
  coupon("admin-coupon-2", "라이브 시청 감사 3,000원 쿠폰", "LIVE", "ISSUING", 3000),
  coupon("admin-coupon-3", "시즌 오프 10,000원 쿠폰", "GENERAL", "ENDED", 10000),
];

export const adminCouponMock: AdminCouponPort = {
  async getCoupons(_accessToken, { shopId, couponType, status, keyword, page, size }) {
    const found = COUPONS.filter(
      (item) =>
        (!shopId || item.shopId === shopId) &&
        (!couponType || item.couponType === couponType) &&
        (!status || item.status === status) &&
        (!keyword || item.couponName.includes(keyword))
    );
    const totalPages = Math.max(1, Math.ceil(found.length / size));
    return mockOk({
      content: found.slice(page * size, (page + 1) * size),
      page,
      size,
      totalElements: found.length,
      totalPages,
      hasNext: page < totalPages - 1,
    });
  },
};
