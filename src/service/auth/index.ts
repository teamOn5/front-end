import { apiMode } from "@/lib/apiMode";

import { authApi } from "./authApi";
import { authMock } from "./authMock";
import type { AuthPort } from "./authPort";

/**
 * API_MODE 에 맞는 auth-service 구현.
 * AUTH_API_MODE=api 면 다른 화면은 가짜 데이터 그대로 두고 로그인·가입만 진짜 백엔드로 보낸다.
 */
export function authService(): AuthPort {
  const mode = process.env.AUTH_API_MODE === "api" ? "api" : apiMode();
  return mode === "api" ? authApi : authMock;
}
