import { cache } from "react";

import { profileService } from "@/service/profile";
import { unsupported } from "@/service/unsupported";

import type { AdminConsolePort } from "./adminConsolePort";

/** 헤더와 사이드바가 같이 부르므로 한 요청에 한 번만 읽는다 */
const readName = cache(async (accountUuid: string, accessToken: string) => {
  const response = await profileService().getMyProfile(accountUuid, accessToken);
  return response.data?.name || "관리자";
});

/** 콘솔 API 는 없다. 지어내지 않고 로그인한 관리자 이름만 채운다 */
export const adminConsoleApi: AdminConsolePort = {
  async getConsole(viewer) {
    const name = viewer ? await readName(viewer.accountUuid, viewer.accessToken) : "관리자";
    return {
      status: 200,
      code: "COMMON2000",
      message: "",
      errors: null,
      data: {
        status: null,
        cpuPercent: null,
        memPercent: null,
        nodeLabel: null,
        unreadAlerts: null,
        operator: { department: name, loginId: "MANAGER", displayName: name, roleLabel: "MANAGER" },
        pendingReviewCount: 0,
      },
    };
  },
  async getPlatformKpi() {
    return unsupported("플랫폼 지표는 아직 지원하지 않아요.");
  },
  async getDashboardHome() {
    return unsupported(
      "대시보드 요약 API 가 아직 없어요. 카테고리·쿠폰·라이브는 왼쪽 메뉴에서 확인해 주세요."
    );
  },
};
