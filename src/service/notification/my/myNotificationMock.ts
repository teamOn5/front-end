import { mockOk } from "@/service/mockOk";
import { hasMockSamples } from "@/service/mockSampleAccount";
import type { ApiResponse } from "@/types/response/apiResponse";

import {
  MOCK_NOTIFICATION_CHANNELS,
  MOCK_NOTIFICATION_SETTING,
  mockMyNotifications,
} from "./myNotificationData";
import type {
  MyNotification,
  MyNotificationPort,
  MyNotificationSetting,
  NotificationChannels,
} from "./myNotificationPort";

function mockFail<T>(status: number, code: string, message: string): ApiResponse<T> {
  return { status, code, message, data: null, errors: null, timestamp: new Date().toISOString() };
}

/** 계정별 알림·설정·채널 (개발 서버가 켜져 있는 동안 남는다) */
type Account = {
  notifications: MyNotification[];
  setting: MyNotificationSetting;
  channels: NotificationChannels;
};
const shared = globalThis as typeof globalThis & {
  __livepickMyNotificationStoreV2?: Map<string, Account>;
};

function account(accountUuid: string): Account {
  shared.__livepickMyNotificationStoreV2 ??= new Map();
  const store = shared.__livepickMyNotificationStoreV2;
  let found = store.get(accountUuid);
  if (!found) {
    found = {
      notifications: hasMockSamples(accountUuid) ? mockMyNotifications(Date.now()) : [],
      setting: { ...MOCK_NOTIFICATION_SETTING },
      channels: hasMockSamples(accountUuid)
        ? structuredClone(MOCK_NOTIFICATION_CHANNELS)
        : { pushDevices: [], email: null },
    };
    store.set(accountUuid, found);
  }
  return found;
}

/** 커서는 "지금까지 넘긴 개수" (가짜) */
export const myNotificationMock: MyNotificationPort = {
  async getNotifications(viewer, { category, isRead, cursor, size }) {
    const { notifications } = account(viewer.accountUuid);
    const filtered = notifications.filter(
      (item) =>
        (!category || item.category === category) && (isRead == null || item.isRead === isRead)
    );
    const start = Number(cursor ?? 0) || 0;
    const page = filtered.slice(start, start + size);
    const hasNext = start + size < filtered.length;
    return mockOk({
      notifications: page,
      unreadCount: notifications.filter((item) => !item.isRead).length,
      nextCursor: hasNext ? String(start + size) : null,
      hasNext,
    });
  },
  async getSummary(viewer) {
    return mockOk({
      unreadCount: account(viewer.accountUuid).notifications.filter((item) => !item.isRead).length,
    });
  },
  async markRead(viewer, notificationId) {
    const now = new Date().toISOString();
    const target = account(viewer.accountUuid).notifications.find(
      (item) => item.notificationId === notificationId
    );
    if (!target) return mockFail(404, "NOTIFICATION4041", "알림을 찾을 수 없습니다.");
    target.isRead = true;
    target.readAt ??= now;
    return mockOk(null);
  },
  async markAllRead(viewer) {
    const now = new Date().toISOString();
    for (const item of account(viewer.accountUuid).notifications) {
      item.isRead = true;
      item.readAt ??= now;
    }
    return mockOk(null);
  },
  async deleteRead(viewer) {
    const found = account(viewer.accountUuid);
    found.notifications = found.notifications.filter((item) => !item.isRead);
    return mockOk(null);
  },
  async deleteNotification(viewer, notificationId) {
    const found = account(viewer.accountUuid);
    found.notifications = found.notifications.filter(
      (item) => item.notificationId !== notificationId
    );
    return mockOk(null);
  },
  async getSetting(viewer) {
    return mockOk({ ...account(viewer.accountUuid).setting });
  },
  async updateSetting(viewer, update) {
    const found = account(viewer.accountUuid);
    const next = { ...found.setting, ...update };
    // 백엔드와 같은 규칙: 야간 알림은 혜택·쿠폰(마케팅) 동의가 있어야 켤 수 있다
    if (update.nightEnabled && !next.benefitCouponEnabled) {
      return mockFail(
        400,
        "NOTIFICATION4002",
        "야간 알림은 혜택·쿠폰 알림 수신에 동의해야 켤 수 있습니다."
      );
    }
    found.setting = { ...next, updatedAt: new Date().toISOString() };
    return mockOk({ ...found.setting });
  },
  async getChannels(viewer) {
    return mockOk(structuredClone(account(viewer.accountUuid).channels));
  },
  async setDeviceStatus(viewer, deviceId, status) {
    const device = account(viewer.accountUuid).channels.pushDevices.find(
      (item) => item.deviceId === deviceId
    );
    if (!device) return mockFail(404, "NOTIFICATION4042", "기기를 찾을 수 없습니다.");
    device.status = status;
    return mockOk(null);
  },
  async deleteDevice(viewer, deviceId) {
    const { channels } = account(viewer.accountUuid);
    channels.pushDevices = channels.pushDevices.filter((item) => item.deviceId !== deviceId);
    return mockOk(null);
  },
  async setEmailStatus(viewer, status) {
    const { channels } = account(viewer.accountUuid);
    if (channels.email) channels.email.status = status;
    return mockOk(null);
  },
  async registerPushToken() {
    return mockOk(null);
  },
};
