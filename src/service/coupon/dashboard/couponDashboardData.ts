import type { ActiveCoupon } from "./couponDashboardPort";

/** 오늘 자정 / n 일 뒤 자정 (마감 시각 흉내) */
function midnightAfter(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(23, 59, 0, 0);
  return date.toISOString();
}

export function mockActiveCoupons(): ActiveCoupon[] {
  return [
    {
      couponId: "cp-101",
      name: "라이브 한정 아우터 10% 즉시할인",
      issuedCount: 168,
      totalCount: 200,
      endsAt: midnightAfter(0),
    },
    {
      couponId: "cp-102",
      name: "첫 구매 감사 ₩5,000 웰컴 쿠폰",
      issuedCount: 202,
      totalCount: 500,
      endsAt: null,
    },
    {
      couponId: "cp-103",
      name: "재방문 고객 감사 ₩3,000 보너스",
      issuedCount: 136,
      totalCount: 200,
      endsAt: midnightAfter(3),
    },
  ];
}
