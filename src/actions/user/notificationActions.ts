"use server";

import { refresh } from "next/cache";

import type { ActionResult } from "@/lib/media/mediaTypes";
import { readUserViewer } from "@/lib/user/userViewer";
import { myNotificationService } from "@/service/notification/my";
import type {
  MyNotificationList,
  MyNotificationSetting,
  MyNotificationSettingUpdate,
  PushDevice,
} from "@/service/notification/my/myNotificationPort";
import type { ApiResponse } from "@/types/response/apiResponse";

/** 알림 서버 액션. 모든 액션은 첫 줄에서 로그인을 다시 확인한다 */
const LOGIN_REQUIRED = "로그인한 회원만 이용할 수 있어요.";

function result<T>(response: ApiResponse<T>, fallback: string): ActionResult<T> {
  if (response.status >= 200 && response.status < 300) {
    return { ok: true, data: response.data as T };
  }
  return { ok: false, message: response.message || fallback };
}

/** 로그인이 풀린 상태(비회원 · 토큰 만료). 알림 창은 에러 대신 "로그인이 필요합니다" 창을 띄운다 */
type LoginRequiredResult = { ok: false; message: string; loginRequired: true };

/** 헤더 🔔 알림 창: 최근 알림 (30일 보관, 최대 30건) */
export async function getRecentNotificationsAction(): Promise<
  ActionResult<MyNotificationList> | LoginRequiredResult
> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED, loginRequired: true };
  const response = await myNotificationService().getNotifications(viewer, { size: 30 });
  // 게이트웨이가 토큰을 거절하면(401) 로그인이 풀린 것으로 본다
  if (response.status === 401) return { ok: false, message: LOGIN_REQUIRED, loginRequired: true };
  return result(response, "알림을 불러오지 못했어요.");
}

export async function markNotificationReadAction(
  notificationId: string
): Promise<ActionResult<null>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const done = result(
    await myNotificationService().markRead(viewer, notificationId),
    "읽음 처리하지 못했어요."
  );
  // 헤더의 안 읽은 수와 목록을 같이 맞춘다
  if (done.ok) refresh();
  return done;
}

export async function deleteNotificationAction(
  notificationId: string
): Promise<ActionResult<null>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const done = result(
    await myNotificationService().deleteNotification(viewer, notificationId),
    "알림을 삭제하지 못했어요."
  );
  if (done.ok) refresh();
  return done;
}

export async function markAllNotificationsReadAction(): Promise<ActionResult<null>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const done = result(
    await myNotificationService().markAllRead(viewer),
    "모두 읽음 처리하지 못했어요."
  );
  if (done.ok) refresh();
  return done;
}

export async function deleteReadNotificationsAction(): Promise<ActionResult<null>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const done = result(
    await myNotificationService().deleteRead(viewer),
    "읽은 알림을 삭제하지 못했어요."
  );
  if (done.ok) refresh();
  return done;
}

const SETTING_KEYS = [
  "allEnabled",
  "benefitCouponEnabled",
  "shopEnabled",
  "liveEnabled",
  "nightEnabled",
] as const;

/** PATCH /api/v1/notification-settings — 바뀐 값만 보낸다 */
export async function updateNotificationSettingAction(
  update: MyNotificationSettingUpdate
): Promise<ActionResult<MyNotificationSetting>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const body: MyNotificationSettingUpdate = {};
  for (const key of SETTING_KEYS) {
    if (typeof update[key] === "boolean") body[key] = update[key];
  }
  if (Object.keys(body).length === 0) return { ok: false, message: "바뀐 설정이 없어요." };
  const saved = result(
    await myNotificationService().updateSetting(viewer, body),
    "알림 설정을 저장하지 못했어요."
  );
  if (saved.ok) refresh();
  return saved;
}

export async function setPushDeviceStatusAction(
  deviceId: string,
  status: PushDevice["status"]
): Promise<ActionResult<null>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  if (status !== "ACTIVE" && status !== "INACTIVE")
    return { ok: false, message: "잘못된 요청이에요." };
  const done = result(
    await myNotificationService().setDeviceStatus(viewer, deviceId, status),
    "기기 알림 상태를 바꾸지 못했어요."
  );
  if (done.ok) refresh();
  return done;
}

export async function deletePushDeviceAction(deviceId: string): Promise<ActionResult<null>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const done = result(
    await myNotificationService().deleteDevice(viewer, deviceId),
    "기기를 삭제하지 못했어요."
  );
  if (done.ok) refresh();
  return done;
}

export async function setEmailChannelAction(
  status: "ACTIVE" | "INACTIVE"
): Promise<ActionResult<null>> {
  const viewer = await readUserViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  if (status !== "ACTIVE" && status !== "INACTIVE")
    return { ok: false, message: "잘못된 요청이에요." };
  const done = result(
    await myNotificationService().setEmailStatus(viewer, status),
    "이메일 수신 상태를 바꾸지 못했어요."
  );
  if (done.ok) refresh();
  return done;
}
