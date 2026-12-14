import { apiMode } from "@/lib/apiMode";

import { adminLiveApi } from "./adminLiveApi";
import { adminLiveMock } from "./adminLiveMock";
import type { AdminLivePort } from "./adminLivePort";

/** 방송 목록은 실제 값. 관리자 API 가 없어 경고·강제 종료는 화면에서만 처리하고, 신고는 비어 있다 */
const withModeration: AdminLivePort = {
  async getMonitor(page) {
    const real = await adminLiveApi.getMonitor(page);
    return real.data ? { ...real, data: { ...real.data, moderation: true } } : real;
  },
};

export function adminLiveService(): AdminLivePort {
  return apiMode() === "api" ? withModeration : adminLiveMock;
}
