import { authServiceUrl } from "@/config/apiuri";
import { createFetchClient } from "@/lib/fetchClients";
import { mockOk } from "@/service/mockOk";

import type { ApiResponse } from "@/types/response/apiResponse";

import type { AuthPort } from "./authPort";

/** 게이트웨이(/api/v1/auth/**) → auth-service. 가입·로그인은 토큰 없이 부른다. */
const authClient = createFetchClient(authServiceUrl());

export const authApi: AuthPort = {
  login: (loginId, password) => authClient.post("/api/v1/auth/login", { loginId, password }),

  signUp: (request) => authClient.post("/api/v1/auth/signup", request),

  refresh: (refreshToken) => authClient.post("/api/v1/auth/refresh", { refreshToken }),

  logout: (accessToken) =>
    authClient.post("/api/v1/auth/logout", undefined, {
      headers: { Authorization: `Bearer ${accessToken}` },
    }),

  requestSignUpEmailCode: (email) => authClient.post("/api/v1/auth/signup/email-code", { email }),

  verifySignUpEmailCode: (email, code) =>
    authClient.post("/api/v1/auth/signup/email-code/verify", { email, code }),

  // (임시) auth-service 에 아이디 중복 확인 API 가 없다. 가입 요청의 409(AUTH4090)로 알려 준다.
  checkLoginId: async (loginId) => mockOk({ loginId, available: null }),

  issueOtp: (request) => authClient.post("/api/v1/auth/otp", request),

  verifyOtp: (request) => authClient.post("/api/v1/auth/otp/verify", request),

  // (임시) 목록에는 POST /api/v1/auth/oauth/{provider} 가 있지만 auth-service develop 에 아직 없다.
  // 백엔드가 생기면 아래 주석 줄로 바꾼다.
  // oauthLogin: (provider, code) => authClient.post(`/api/v1/auth/oauth/${provider}`, { code }),
  oauthLogin: async () => notReady("간편 로그인은 아직 준비 중이에요. 아이디로 로그인해 주세요."),
};

function notReady<T>(message: string): ApiResponse<T> {
  return { status: 501, code: "CLIENT5010", message, data: null, errors: null };
}
