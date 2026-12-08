import type { ShopCoupon } from "./shopCouponPort";

function daysLater(now: number, days: number) {
  const date = new Date(now + days * 86_400_000);
  date.setHours(23, 59, 59, 0);
  return date.toISOString();
}

/** 디자인 예시 쿠폰 3장 (₩3,000 / ₩5,000 구독자 전용 / ₩10,000 수량 한정) */
export function seedShopCoupons(now: number): Omit<ShopCoupon, "isClaimed">[] {
  return [
    {
      shopCouponId: "shop-coupon-3000",
      couponName: "스토어 기본 할인 쿠폰",
      couponDescription: "스토어 전 상품 대상",
      discountType: "AMOUNT",
      discountAmount: 3_000,
      discountRate: null,
      maxDiscountAmount: null,
      minimumOrderAmount: 30_000,
      endAt: daysLater(now, 14),
      soldOut: false,
      tagLabel: "MEMBERSHIP",
      sideNote: null,
      footNote: "모노아카이브 스토어 전용",
      subscriberOnly: false,
    },
    {
      shopCouponId: "shop-coupon-5000",
      couponName: "구독자 전용 웰컴 바우처",
      couponDescription: "첫 구매 시 사용 가능",
      discountType: "AMOUNT",
      discountAmount: 5_000,
      discountRate: null,
      maxDiscountAmount: null,
      minimumOrderAmount: 50_000,
      endAt: daysLater(now, 30),
      soldOut: false,
      tagLabel: "EXCLUSIVE FOLLOWER",
      sideNote: "신규 고객",
      footNote: "계정당 1회 발급",
      subscriberOnly: true,
    },
    {
      shopCouponId: "shop-coupon-10000",
      couponName: "시즌 특별 할인 쿠폰",
      couponDescription: "2025 S/S 컬렉션 특별 쿠폰",
      discountType: "AMOUNT",
      discountAmount: 10_000,
      discountRate: null,
      maxDiscountAmount: null,
      minimumOrderAmount: 150_000,
      endAt: daysLater(now, 7),
      soldOut: false,
      tagLabel: "SEASONAL CART",
      sideNote: "수량 한정",
      footNote: "블레이저 & 코트 적용 가능",
      subscriberOnly: false,
    },
  ];
}
