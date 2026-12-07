import type { ApiResponse } from "@/types/response/apiResponse";

/**
 * 판매자 대시보드의 매출·주문 숫자. (임시) order-service 에 대시보드 API 가 아직 없다.
 * API 가 나오면 필드 이름을 맞추고 orderDashboardApi.ts 를 만든다.
 */
export type OrderDashboard = {
  /** 오늘 결제 금액 */
  todaySales: {
    amount: number;
    /** 전주 같은 요일 대비 증감률(%) */
    changeRate: number;
    /** 정산 예정 금액 */
    settlementAmount: number;
    /** 평균 주문 객단가 */
    averageOrderValue: number;
    /** 오늘 시간대별 결제 금액 (작은 선 그래프) */
    trend: number[];
  };
  /** 오늘 들어온 주문 */
  newOrders: { paid: number; preparing: number; canceled: number };
  /** 최근 7일 매출 (오래된 날 → 오늘) */
  weeklySales: {
    date: string;
    amount: number;
    /** 전주 같은 요일 매출 */
    previousAmount: number;
    /** 그날 라이브 방송이 있었는지 */
    hadLive: boolean;
  }[];
  /** 정산율(%) */
  settlementRate: number;
  /** 오늘 시간대별 주문 수 */
  hourlyOrders: { hour: number; count: number }[];
  /** 라이브 최대 동시 접속 (live-service 값, 나중에 그쪽에서 가져온다) */
  maxConcurrentViewers: number;
  /** 주문 처리 단계별 건수 */
  pipeline: {
    paid: number;
    preparing: number;
    shipping: number;
    delivered: number;
    claimRequested: number;
  };
  /** 운송장을 아직 안 뽑은 주문 수 */
  invoicePendingCount: number;
};

export type OrderDashboardRequest = { shopUuid: string; accessToken: string | null };

export interface OrderDashboardPort {
  getDashboard(request: OrderDashboardRequest): Promise<ApiResponse<OrderDashboard>>;
}
