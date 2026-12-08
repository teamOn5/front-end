import { apiMode } from "@/lib/apiMode";

import { myNotificationApi } from "./myNotificationApi";
import { myNotificationMock } from "./myNotificationMock";
import type { MyNotificationPort } from "./myNotificationPort";

const NOTIFICATION_API_READY = true;

export function myNotificationService(): MyNotificationPort {
  return apiMode() === "api" && NOTIFICATION_API_READY ? myNotificationApi : myNotificationMock;
}
