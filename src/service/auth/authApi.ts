import { authServiceUrl } from "@/config/apiuri";
import { createFetchClient } from "@/lib/fetchClients";
import { mockOk } from "@/service/mockOk";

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

  oauthLogin: (provider, code) => authClient.post(`/api/v1/auth/oauth/${provider}`, { code }),
};
