import type { UserViewer } from "@/lib/user/userViewer";
import { gatewayClient } from "@/service/gatewayClient";
import { unsupported } from "@/service/unsupported";
import type { ApiResponse } from "@/types/response/apiResponse";

import type {
  MyNotification,
  MyNotificationList,
  MyNotificationPort,
  MyNotificationSetting,
  PushDevice,
} from "./myNotificationPort";

const NOTIFICATION_PATH = "/api/v1/notifications";
const SETTING_PATH = "/api/v1/notification-settings";
const TOKEN_PATH = "/api/v1/notification-tokens";

function auth({ accessToken }: UserViewer) {
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;
}

/** notification-service NotificationTokenListItemResponse */
type TokenResponse = {
  tokenId: string;
  channelType: "IN_APP" | "PUSH" | "EMAIL";
  status: PushDevice["status"];
  deviceName: string | null;
  updatedAt: string;
};

function toDevice({ tokenId, deviceName, status, updatedAt }: TokenResponse): PushDevice {
  const name = deviceName || "이름 없는 기기";
  return {
    deviceId: tokenId,
    deviceName: name,
    description: `최근 갱신 ${updatedAt.slice(0, 10).replaceAll("-", ".")}`,
    kind: /iphone|ipad|android|galaxy|mobile/i.test(name) ? "MOBILE" : "DESKTOP",
    status,
  };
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
  /** GET /api/v1/notifications?category=&is_read=&cursor=&size= */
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
  /** PATCH /api/v1/notifications/{notificationId}/read */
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
  /** PATCH /api/v1/notifications/read-all */
  async markAllRead(viewer) {
    return noData(
      await gatewayClient.patch(`${NOTIFICATION_PATH}/read-all`, {}, { headers: auth(viewer) })
    );
  },
  /** DELETE /api/v1/notifications/read */
  async deleteRead(viewer) {
    return noData(
      await gatewayClient.delete(`${NOTIFICATION_PATH}/read`, { headers: auth(viewer) })
    );
  },
  /** DELETE /api/v1/notifications/{notificationId} */
  async deleteNotification(viewer, notificationId) {
    return noData(
      await gatewayClient.delete(`${NOTIFICATION_PATH}/${encodeURIComponent(notificationId)}`, {
        headers: auth(viewer),
      })
    );
  },
  /** GET /api/v1/notification-settings */
  getSetting(viewer) {
    return gatewayClient.get<MyNotificationSetting>(SETTING_PATH, { headers: auth(viewer) });
  },
  /** PATCH /api/v1/notification-settings */
  updateSetting(viewer, update) {
    return gatewayClient.patch<MyNotificationSetting>(SETTING_PATH, update, {
      headers: auth(viewer),
    });
  },
  /** GET /api/v1/notification-tokens (푸시 기기만) */
  async getChannels(viewer) {
    const response = await gatewayClient.get<TokenResponse[]>(TOKEN_PATH, {
      headers: auth(viewer),
    });
    if (!response.data) return { ...response, data: null };
    const pushDevices = response.data.filter((item) => item.channelType === "PUSH").map(toDevice);
    return { ...response, data: { pushDevices, email: null, emailSupported: false } };
  },
  /** PATCH /api/v1/notification-tokens/{tokenId}/activate · deactivate */
  async setDeviceStatus(viewer, deviceId, status) {
    const action = status === "ACTIVE" ? "activate" : "deactivate";
    return noData(
      await gatewayClient.patch(
        `${TOKEN_PATH}/${encodeURIComponent(deviceId)}/${action}`,
        {},
        { headers: auth(viewer) }
      )
    );
  },
  /** DELETE /api/v1/notification-tokens/{tokenId} */
  async deleteDevice(viewer, deviceId) {
    return noData(
      await gatewayClient.delete(`${TOKEN_PATH}/${encodeURIComponent(deviceId)}`, {
        headers: auth(viewer),
      })
    );
  },
  async setEmailStatus() {
    return unsupported<null>("이메일 수신 설정은 아직 지원하지 않아요.");
  },
  /** POST /api/v1/notification-tokens { token, deviceName } */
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
