import type { UserViewer } from "@/lib/user/userViewer";
import { gatewayClient } from "@/service/gatewayClient";
import type { ApiResponse } from "@/types/response/apiResponse";

import type {
  MyNotification,
  MyNotificationList,
  MyNotificationPort,
  MyNotificationSetting,
  NotificationChannels,
} from "./myNotificationPort";

const NOTIFICATION_PATH = "/api/v1/notifications";
const SETTING_PATH = "/api/v1/notification-settings";
const TOKEN_PATH = "/api/v1/notification-tokens";

function auth({ accessToken }: UserViewer) {
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;
}

type NotificationResponse = Omit<MyNotification, "payload"> & { payload: unknown };

/** payload 는 JSON 그대로 온다 (@JsonRawValue). 객체가 아니면 버린다 */
function toPayload(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === "object" && !Array.isArray(value))
    return value as Record<string, unknown>;
  if (typeof value === "string") {
    try {
      return toPayload(JSON.parse(value));
    } catch {
      return null;
    }
  }
  return null;
}

function noData<T>(response: ApiResponse<T>): ApiResponse<null> {
  return { ...response, data: null };
}

export const myNotificationApi: MyNotificationPort = {
  /** GET /api/v1/notifications?category=&is_read=&cursor=&size= (완료) */
  async getNotifications(viewer, { category, isRead, cursor, size }) {
    const response = await gatewayClient.get<
      Omit<MyNotificationList, "notifications"> & { notifications: NotificationResponse[] }
    >(NOTIFICATION_PATH, {
      params: { category, is_read: isRead, cursor, size },
      headers: auth(viewer),
    });
    if (!response.data) return { ...response, data: null };
    return {
      ...response,
      data: {
        ...response.data,
        notifications: response.data.notifications.map((item) => ({
          ...item,
          payload: toPayload(item.payload),
        })),
      },
    };
  },
  async getSummary(viewer) {
    const response = await gatewayClient.get<{ unreadCount: number }>(NOTIFICATION_PATH, {
      params: { size: 1 },
      headers: auth(viewer),
    });
    if (!response.data) return { ...response, data: null };
    return { ...response, data: { unreadCount: response.data.unreadCount } };
  },
  /** (임시 경로) */
  async markRead(viewer, notificationId) {
    return noData(
      await gatewayClient.patch(
        `${NOTIFICATION_PATH}/${encodeURIComponent(notificationId)}/read`,
        {},
        {
          headers: auth(viewer),
        }
      )
    );
  },
  /** (임시 경로) */
  async markAllRead(viewer) {
    return noData(
      await gatewayClient.patch(`${NOTIFICATION_PATH}/read-all`, {}, { headers: auth(viewer) })
    );
  },
  /** (임시 경로) */
  async deleteRead(viewer) {
    return noData(
      await gatewayClient.delete(NOTIFICATION_PATH, {
        params: { is_read: true },
        headers: auth(viewer),
      })
    );
  },
  /** GET /api/v1/notification-settings (완료) */
  getSetting(viewer) {
    return gatewayClient.get<MyNotificationSetting>(SETTING_PATH, { headers: auth(viewer) });
  },
  /** PATCH /api/v1/notification-settings (완료) */
  updateSetting(viewer, update) {
    return gatewayClient.patch<MyNotificationSetting>(SETTING_PATH, update, {
      headers: auth(viewer),
    });
  },
  /** (임시 경로) 기기·이메일 채널 목록 */
  getChannels(viewer) {
    return gatewayClient.get<NotificationChannels>(`${TOKEN_PATH}/me`, { headers: auth(viewer) });
  },
  /** (임시 경로) */
  async setDeviceStatus(viewer, deviceId, status) {
    return noData(
      await gatewayClient.patch(
        `${TOKEN_PATH}/${encodeURIComponent(deviceId)}`,
        { status },
        {
          headers: auth(viewer),
        }
      )
    );
  },
  /** (임시 경로) */
  async deleteDevice(viewer, deviceId) {
    return noData(
      await gatewayClient.delete(`${TOKEN_PATH}/${encodeURIComponent(deviceId)}`, {
        headers: auth(viewer),
      })
    );
  },
  /** (임시 경로) */
  async setEmailStatus(viewer, status) {
    return noData(
      await gatewayClient.patch(`${SETTING_PATH}/email`, { status }, { headers: auth(viewer) })
    );
  },
  /** POST /api/v1/notification-tokens { token, deviceName } (완료) */
  async registerPushToken(viewer, token, deviceName) {
    return noData(
      await gatewayClient.post(
        TOKEN_PATH,
        { token, deviceName: deviceName.slice(0, 50) },
        { headers: auth(viewer) }
      )
    );
  },
};
