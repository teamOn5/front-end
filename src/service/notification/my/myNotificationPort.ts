import type { UserViewer } from "@/lib/user/userViewer";
import type { ApiResponse } from "@/types/response/apiResponse";

export type MyNotificationSummary = { unreadCount: number };

export interface MyNotificationPort {
  /** notification-service GET /api/v1/notifications?size=1 의 unreadCount (완료) */
  getSummary(viewer: UserViewer): Promise<ApiResponse<MyNotificationSummary>>;
}
