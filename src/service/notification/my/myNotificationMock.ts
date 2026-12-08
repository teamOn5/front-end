import { notificationService } from "@/service/notification";

import type { MyNotificationPort } from "./myNotificationPort";

/** 헤더 🔔 와 같은 가짜 값을 쓴다 */
export const myNotificationMock: MyNotificationPort = {
  getSummary(viewer) {
    return notificationService().getSummary(viewer.accountUuid);
  },
};
