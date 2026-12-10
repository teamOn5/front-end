import { authApiMode } from "@/lib/apiMode";

import { profileApi } from "./profileApi";
import { profileMock } from "./profileMock";
import type { ProfilePort } from "./profilePort";

/** 내 프로필은 회원 쪽이라 AUTH_API_MODE=api 여도 진짜(GET /api/v1/profiles/me)를 쓴다 */
export function profileService(): ProfilePort {
  return authApiMode() === "api" ? profileApi : profileMock;
}
