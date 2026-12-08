import type { ApiResponse } from "@/types/response/apiResponse";

import type { RecoveryPort } from "./recoveryPort";

/**
 * (임시) auth-service 에 아이디 찾기 · 비밀번호 재설정 API 가 아직 없다.
 * 화면이 멈추지 않게 "준비 중" 실패를 돌려준다. API 가 생기면 여기만 바꾼다.
 */
function notReady<T>(): Promise<ApiResponse<T>> {
  return Promise.resolve({
    status: 501,
    code: "CLIENT5010",
    message: "아직 준비 중인 기능이에요. 고객센터(1588-0000)로 문의해 주세요.",
    data: null,
    errors: null,
  });
}

export const recoveryApi: RecoveryPort = {
  requestFindIdCode: () => notReady(),
  verifyFindIdCode: () => notReady(),
  checkAccount: () => notReady(),
  requestResetCode: () => notReady(),
  verifyResetCode: () => notReady(),
  resetPassword: () => notReady(),
};
