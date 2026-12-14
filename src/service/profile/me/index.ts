import { authApiMode } from "@/lib/apiMode";

import { meProfileApi } from "./meProfileApi";
import { meProfileMock } from "./meProfileMock";
import type { MeProfilePort } from "./meProfilePort";

/**
 * AUTH_API_MODE(없으면 API_MODE)=api 면 진짜, 아니면 가짜 데이터 (섞지 않는다).
 * 백엔드에 없는 기능은 meProfileApi 가 "지원하지 않음" 또는 빈 결과를 돌려준다.
 */
export function meProfileService(): MeProfilePort {
  return authApiMode() === "api" ? meProfileApi : meProfileMock;
}
