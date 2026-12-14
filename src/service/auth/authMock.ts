import { MOCK_SELLER_ACCOUNT_UUID, MOCK_USER_ACCOUNT_UUID } from "@/service/profile/profileData";
import { mockOk } from "@/service/mockOk";
import type { ApiResponse } from "@/types/response/apiResponse";

import { MOCK_EMAIL_CODE, MOCK_PASSWORD, mockAccounts } from "./authData";
import type { AccountRole, AuthPort, TokenData } from "./authPort";

/** 가짜 모드에서도 서버 오류 모양(코드·메시지)을 똑같이 돌려준다 */
function mockFail<T>(status: number, code: string, message: string): ApiResponse<T> {
  return { status, code, message, data: null, errors: null, timestamp: new Date().toISOString() };
}

/** 서명 없는 가짜 JWT. 진짜 서버로는 절대 보내지 않는다(가짜 모드 전용). */
function fakeJwt(accountUuid: string, role: AccountRole) {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24;
  return `${encode({ alg: "none" })}.${encode({ sub: accountUuid, role, exp })}.mock`;
}

function tokens(accountUuid: string, role: AccountRole): TokenData {
  return {
    accountUuid,
    accessToken: fakeJwt(accountUuid, role),
    refreshToken: `mock-refresh-${accountUuid}`,
    accessExpiresInSeconds: 60 * 60 * 24,
    refreshExpiresInSeconds: 60 * 60 * 24 * 2,
    role,
  };
}

/** 가짜 모드 이메일 인증 토큰: 이메일을 그대로 담는다 */
const VERIFIED_PREFIX = "mock-verified:";

export const authMock: AuthPort = {
  async login(loginId, password) {
    const account = mockAccounts.find((item) => item.loginId === loginId);
    if (!account || password !== MOCK_PASSWORD) {
      return mockFail(401, "AUTH4010", "아이디 또는 비밀번호가 일치하지 않습니다.");
    }
    return mockOk(tokens(account.accountUuid, account.role));
  },

  async signUp(request) {
    if (mockAccounts.some((item) => item.loginId === request.loginId)) {
      return mockFail(409, "AUTH4090", "이미 가입된 아이디입니다.");
    }
    if (request.emailVerificationToken !== `${VERIFIED_PREFIX}${request.email.toLowerCase()}`) {
      return mockFail(400, "AUTH4003", "이메일 인증을 먼저 완료해 주세요.");
    }
    // 가짜 화면 데이터가 이어지도록 역할별 가짜 계정 번호를 쓴다
    const accountUuid =
      request.role === "SELLER" ? MOCK_SELLER_ACCOUNT_UUID : MOCK_USER_ACCOUNT_UUID;
    const { accessToken, refreshToken, role } = tokens(accountUuid, request.role);
    return mockOk({ accessToken, refreshToken, role });
  },

  async refresh(refreshToken) {
    const accountUuid = refreshToken.replace("mock-refresh-", "");
    const account = mockAccounts.find((item) => item.accountUuid === accountUuid);
    if (!account) return mockFail(401, "AUTH4012", "리프레시 토큰이 올바르지 않습니다.");
    return mockOk(tokens(account.accountUuid, account.role));
  },

  async logout() {
    return mockOk(null);
  },

  async requestSignUpEmailCode() {
    return mockOk({ expiresInSeconds: 300, resendAfterSeconds: 60 });
  },

  async verifySignUpEmailCode(email, code) {
    if (code !== MOCK_EMAIL_CODE) {
      return mockFail(400, "AUTH4001", "인증 코드가 올바르지 않습니다.");
    }
    return mockOk({
      verificationToken: `${VERIFIED_PREFIX}${email.trim().toLowerCase()}`,
      expiresInSeconds: 1800,
    });
  },

  async checkLoginId(loginId) {
    const available = !mockAccounts.some((item) => item.loginId === loginId);
    return mockOk({ loginId, available });
  },

  async issueOtp(request) {
    if (!mockAccounts.some((item) => item.accountUuid === request.accountUuid)) {
      return mockFail(404, "AUTH4041", "계정을 찾을 수 없습니다.");
    }
    return mockOk(null);
  },

  async verifyOtp(request) {
    if (request.code !== MOCK_EMAIL_CODE) {
      return mockFail(400, "AUTH4001", "인증 코드가 올바르지 않습니다.");
    }
    return mockOk({ accountUuid: request.accountUuid, purpose: request.purpose });
  },

  async oauthLogin() {
    return mockFail(
      501,
      "CLIENT5010",
      "간편 로그인은 아직 준비 중이에요. 아이디로 로그인해 주세요."
    );
  },
};
