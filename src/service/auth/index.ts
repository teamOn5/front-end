import { apiMode } from "@/lib/apiMode";

import { authApi } from "./authApi";
import { authMock } from "./authMock";
import type { AuthPort } from "./authPort";

/** API_MODE 에 맞는 auth-service 구현 */
export function authService(): AuthPort {
  return apiMode() === "api" ? authApi : authMock;
}
