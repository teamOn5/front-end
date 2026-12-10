import { authServiceUrl } from "@/config/apiuri";
import { createFetchClient } from "@/lib/fetchClients";
import { mockOk } from "@/service/mockOk";

import type { EmailCodeIssued } from "../authPort";
import type { RecoveryPort } from "./recoveryPort";

/** 게이트웨이(/api/v1/auth/**) → auth-service. 모두 토큰 없이 부른다. */
const client = createFetchClient(authServiceUrl());

/** auth-service FindLoginIdResponse */
type FindLoginIdResponse = { maskedLoginId: string; joinedAt: string };

export const recoveryApi: RecoveryPort = {
  requestFindIdCode: (email) =>
    client.post<EmailCodeIssued>("/api/v1/auth/find-id/email-code", { email }),

  // 백엔드는 계정 하나만 돌려준다 → 화면 모양(목록)에 맞춰 한 건짜리 목록으로 바꾼다
  async verifyFindIdCode(email, code) {
    const response = await client.post<FindLoginIdResponse>("/api/v1/auth/find-id", {
      email,
      code,
    });
    const data = response.data;
    return {
      ...response,
      data: data
        ? [
            {
              maskedLoginId: data.maskedLoginId,
              joinedAt: data.joinedAt,
              role: null,
              linkedProvider: null,
            },
          ]
        : null,
    };
  },

  // 계정 확인 API 가 없다 → 형식만 통과시킨다. 가입 여부는 보안코드 발송 때 확인된다.
  checkAccount: async () => mockOk({ role: null, joinedAt: null }),

  requestResetCode: (email) =>
    client.post<EmailCodeIssued>("/api/v1/auth/password-reset/email-code", { email }),

  verifyResetCode: (email, code) =>
    client.post("/api/v1/auth/password-reset/email-code/verify", { email, code }),

  resetPassword: (email, resetToken, newPassword) =>
    client.post("/api/v1/auth/password-reset", { email, resetToken, newPassword }),
};
