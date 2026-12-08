import { apiMode } from "@/lib/apiMode";

import { recoveryApi } from "./recoveryApi";
import { recoveryMock } from "./recoveryMock";
import type { RecoveryPort } from "./recoveryPort";

/** API_MODE 에 맞는 아이디 찾기 · 비밀번호 재설정 구현 */
export function recoveryService(): RecoveryPort {
  return apiMode() === "api" ? recoveryApi : recoveryMock;
}
