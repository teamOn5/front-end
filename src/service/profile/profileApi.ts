import { gatewayClient } from "@/service/gatewayClient";

import type { ProfilePort } from "./profilePort";

/** user-service ProfileResponse 중 이름에 쓰는 값 */
type ProfileResponse = {
  accountUuid: string;
  nickname: string;
  displayName: string;
};

/** GET /api/v1/profiles/me (게이트웨이가 토큰의 계정으로 X-Account-Id 를 붙인다) */
export const profileApi: ProfilePort = {
  async getMyProfile(_accountUuid, accessToken) {
    if (!accessToken) {
      return { status: 401, code: "COMMON4010", message: "", data: null, errors: null };
    }
    const response = await gatewayClient.get<ProfileResponse>("/api/v1/profiles/me", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const data = response.data;
    return {
      ...response,
      data: data
        ? { accountUuid: data.accountUuid, name: data.displayName || data.nickname }
        : null,
    };
  },
};
