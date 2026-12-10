import { authApiMode } from "@/lib/apiMode";

import { recoveryApi } from "./recoveryApi";
import { recoveryMock } from "./recoveryMock";
import type { RecoveryPort } from "./recoveryPort";

/**
 * API_MODE 에 맞는 아이디 찾기 · 비밀번호 재설정 구현.
 * 로그인 · 가입과 같이 AUTH_API_MODE=api 면 이것도 진짜 백엔드로 보낸다.
 */
export function recoveryService(): RecoveryPort {
  return authApiMode() === "api" ? recoveryApi : recoveryMock;
}
