import type { OrderDashboard } from "./orderDashboardPort";

/** 오늘부터 거꾸로 n 일 전 날짜 (YYYY-MM-DD, 한국 시간) */
function daysAgo(n: number) {
  const date = new Date(Date.now() - n * 24 * 60 * 60 * 1000);
  return date.toLocaleDateString("en-CA", { timeZone: "Asia/Seoul" });
}

/** 판매자 대시보드 매출·주문 가짜 데이터. 날짜를 "오늘" 기준으로 맞추려고 함수로 만든다. */
export function mockOrderDashboard(): OrderDashboard {
  const weekAmounts = [
    9_120_000, 10_480_000, 9_960_000, 11_250_000, 13_870_000, 24_190_000, 18_420_000,
  ];
  const previousAmounts = [
    8_600_000, 9_100_000, 9_400_000, 9_800_000, 11_300_000, 10_800_000, 16_040_000,
  ];

  return {
    todaySales: {
      amount: 18_420_000,
      changeRate: 14.8,
      settlementAmount: 17_683_200,
      averageOrderValue: 219_280,
      trend: [3, 4, 3.6, 5, 4.4, 6.2, 5.6, 7.4],
    },
    newOrders: { paid: 62, preparing: 18, canceled: 4 },
    weeklySales: weekAmounts.map((amount, index) => ({
      date: daysAgo(6 - index),
      amount,
      previousAmount: previousAmounts[index] ?? 0,
      hadLive: index === 5,
    })),
    settlementRate: 96,
    hourlyOrders: [
      { hour: 9, count: 4 },
      { hour: 10, count: 8 },
      { hour: 11, count: 11 },
      { hour: 12, count: 26 },
      { hour: 13, count: 15 },
      { hour: 14, count: 9 },
      { hour: 15, count: 11 },
    ],
    maxConcurrentViewers: 1480,
    pipeline: { paid: 62, preparing: 18, shipping: 114, delivered: 450, claimRequested: 3 },
    invoicePendingCount: 18,
  };
}
