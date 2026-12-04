import { mockOk } from "@/mocks/apiResponse";
import { mockNotificationSummary } from "@/mocks/notifications";

import type { NotificationPort } from "./notificationPort";

export const notificationMock: NotificationPort = {
  async getSummary() {
    return mockOk(mockNotificationSummary);
  },
};
