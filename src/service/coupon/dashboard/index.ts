import { couponDashboardMock } from "./couponDashboardMock";
import type { CouponDashboardPort } from "./couponDashboardPort";

/**
 * (임시) 판매자 쿠폰 목록 게이트웨이 경로가 없어서 가짜 데이터만 쓴다.
 * 진짜 API 가 나오면 couponDashboardApi.ts 를 만들고 apiMode() === "api" 일 때 돌려준다
 * (service/shop/dashboard/index.ts 와 같은 방식).
 */
export function couponDashboardService(): CouponDashboardPort {
  return couponDashboardMock;
}
