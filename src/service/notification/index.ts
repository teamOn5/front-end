import { readsFallback } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";

import { myNotificationApi } from "./my/myNotificationApi";
import { notificationMock } from "./notificationMock";
import type { NotificationPort } from "./notificationPort";

/** GET /api/v1/notifications 의 unreadCount (사용자 알림과 같은 API) */
const notificationApi: NotificationPort = {
  getSummary: (accountUuid, accessToken) =>
    myNotificationApi.getSummary({ accountUuid, accessToken: accessToken ?? null }),
};

/** API_MODE 에 맞는 구현 */
export function notificationService(): NotificationPort {
  return apiMode() === "api" ? readsFallback(notificationApi, notificationMock) : notificationMock;
}
