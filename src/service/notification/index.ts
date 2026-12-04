import { notificationMock } from "./notificationMock";
import type { NotificationPort } from "./notificationPort";

/** API_MODE 에 맞는 구현. 진짜 구현(notificationApi.ts)이 생기면 apiMode() 로 고른다. */
export function notificationService(): NotificationPort {
  return notificationMock;
}
