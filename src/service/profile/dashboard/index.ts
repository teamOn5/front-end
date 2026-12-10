import { authApiMode } from "@/lib/apiMode";
import type { UserViewer } from "@/lib/user/userViewer";
import { gatewayClient } from "@/service/gatewayClient";
import type { ApiResponse } from "@/types/response/apiResponse";

/** user-service DashboardSummaryResponse (shop.events · order.events 로 모은 숫자) */
export type DashboardSummary = {
  subscribedShopCount: number;
  inProgressOrderCount: number;
  readyForShippingCount: number;
  inDeliveryCount: number;
};

/**
 * 마이페이지 요약 카드: GET /api/v1/profiles/me/dashboard/summary
 * 가짜 모드면 null (화면이 주문 · 구독 가짜 데이터로 계산한다).
 */
export async function getDashboardSummary({
  accessToken,
}: UserViewer): Promise<ApiResponse<DashboardSummary> | null> {
  if (authApiMode() !== "api") return null;
  return gatewayClient.get<DashboardSummary>("/api/v1/profiles/me/dashboard/summary", {
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
    timeout: 8000,
  });
}
