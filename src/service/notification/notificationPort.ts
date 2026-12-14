import type { ApiResponse } from "@/types/response/apiResponse";

export type NotificationSummary = {
  unreadCount: number;
};

/** notification-service. 헤더 🔔 점에 쓰는 안 읽은 알림 수 */
export interface NotificationPort {
  getSummary(accountUuid: string, accessToken?: string): Promise<ApiResponse<NotificationSummary>>;
}
