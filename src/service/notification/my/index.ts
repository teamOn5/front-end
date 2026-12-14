import { readsFallback } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";

import { myNotificationApi } from "./myNotificationApi";
import { myNotificationMock } from "./myNotificationMock";
import type { MyNotificationPort } from "./myNotificationPort";

/**
 * API_MODE=api 면 모두 진짜 notification-service 를 부른다 (아직 없는 기능은 임시 경로).
 * API_MODE=mock 은 로그인 없이 화면만 확인할 때 쓴다.
 */
export function myNotificationService(): MyNotificationPort {
  return apiMode() === "api"
    ? readsFallback(myNotificationApi, myNotificationMock)
    : myNotificationMock;
}
