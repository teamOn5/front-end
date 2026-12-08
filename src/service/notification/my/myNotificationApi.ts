import type { UserViewer } from "@/lib/user/userViewer";
import { gatewayClient } from "@/service/gatewayClient";

import type { MyNotificationPort } from "./myNotificationPort";

type NotificationListResponse = { unreadCount: number };

function auth({ accessToken }: UserViewer) {
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;
}

export const myNotificationApi: MyNotificationPort = {
  async getSummary(viewer) {
    const response = await gatewayClient.get<NotificationListResponse>("/api/v1/notifications", {
      params: { size: 1 },
      headers: auth(viewer),
    });
    if (!response.data) return { ...response, data: null };
    return { ...response, data: { unreadCount: response.data.unreadCount } };
  },
};
