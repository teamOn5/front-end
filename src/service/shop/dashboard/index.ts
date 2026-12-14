import { readsFallback } from "@/lib/apiFallback";
import { shopApiMode } from "@/lib/apiMode";

import { shopDashboardApi } from "./shopDashboardApi";
import { shopDashboardMock } from "./shopDashboardMock";
import type { ShopDashboardPort } from "./shopDashboardPort";

/**
 * API_MODE=api 면 진짜 shop-service (대시보드 요약), 아니면 가짜 데이터.
 * 판매자 데이터는 사람·쇼핑몰마다 달라서 캐시하지 않는다.
 */
export function shopDashboardService(): ShopDashboardPort {
  return shopApiMode() === "api"
    ? readsFallback(shopDashboardApi, shopDashboardMock)
    : shopDashboardMock;
}
