import { mockOk } from "@/service/mockOk";
import type { ApiResponse } from "@/types/response/apiResponse";

import { MOCK_EMAIL_CODE, mockAccounts } from "../authData";
import type { RecoveryPort } from "./recoveryPort";

function mockFail<T>(status: number, code: string, message: string): ApiResponse<T> {
  return { status, code, message, data: null, errors: null, timestamp: new Date().toISOString() };
}

/** 아이디 앞 3글자만 보여 주고 나머지는 *** */
function maskLoginId(loginId: string) {
  return `${loginId.slice(0, 3)}***`;
}

function accountByEmail(email: string) {
  const normalized = email.trim().toLowerCase();
  return mockAccounts.find((item) => item.email === normalized);
}

const NOT_FOUND = "입력하신 이메일로 가입된 계정이 없어요.";
const WRONG_CODE = "인증 코드가 올바르지 않습니다.";

export const recoveryMock: RecoveryPort = {
  async requestFindIdCode(email) {
    if (!accountByEmail(email)) return mockFail(404, "AUTH4041", NOT_FOUND);
    return mockOk({ expiresInSeconds: 300, resendAfterSeconds: 60 });
  },

  async verifyFindIdCode(email, code) {
    const account = accountByEmail(email);
    if (!account) return mockFail(404, "AUTH4041", NOT_FOUND);
    if (code !== MOCK_EMAIL_CODE) return mockFail(400, "AUTH4001", WRONG_CODE);
    return mockOk([
      {
        maskedLoginId: maskLoginId(account.loginId),
        role: account.role,
        joinedAt: "2024-03-15T03:00:00Z",
        linkedProvider: account.role === "MEMBER" ? "KAKAO" : null,
      },
    ]);
  },

  async checkAccount(email) {
    const account = accountByEmail(email);
    if (!account) return mockFail(404, "AUTH4041", NOT_FOUND);
    return mockOk({ role: account.role, joinedAt: "2023-11-20T03:00:00Z" });
  },

  async requestResetCode(email) {
    if (!accountByEmail(email)) return mockFail(404, "AUTH4041", NOT_FOUND);
    return mockOk({ expiresInSeconds: 300, resendAfterSeconds: 60 });
  },

  async verifyResetCode(email, code) {
    if (!accountByEmail(email)) return mockFail(404, "AUTH4041", NOT_FOUND);
    if (code !== MOCK_EMAIL_CODE) return mockFail(400, "AUTH4001", WRONG_CODE);
    return mockOk({
      resetToken: `mock-reset:${email.trim().toLowerCase()}`,
      expiresInSeconds: 900,
    });
  },

  async resetPassword(email, resetToken) {
    if (resetToken !== `mock-reset:${email.trim().toLowerCase()}`) {
      return mockFail(400, "AUTH4000", "인증을 다시 진행해 주세요.");
    }
    return mockOk(null);
  },
};
