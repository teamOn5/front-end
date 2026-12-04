import { mockOk } from "@/service/mockOk";
import { mockNotificationSummary } from "./notificationData";

import type { NotificationPort } from "./notificationPort";

export const notificationMock: NotificationPort = {
  async getSummary() {
    return mockOk(mockNotificationSummary);
  },
};
