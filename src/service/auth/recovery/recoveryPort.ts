import type { ApiResponse } from "@/types/response/apiResponse";

import type { AccountRole, EmailCodeIssued } from "../authPort";

/**
 * (임시) 아이디 찾기 · 비밀번호 재설정.
 * auth-service 에 아직 API 가 없다 → 가짜 모드에서만 동작하고, api 모드는 "준비 중" 실패를 돌려준다.
 * 백엔드 API 가 나오면 recoveryApi.ts 만 채운다.
 */
export type SocialProvider = "KAKAO" | "GOOGLE";

export type FoundAccount = {
  /** 가린 아이디 (예: liv***@naver.com) */
  maskedLoginId: string;
  role: AccountRole;
  joinedAt: string;
  /** 간편 로그인으로 가입했으면 그 서비스 */
  linkedProvider: SocialProvider | null;
};

export type AccountCheck = {
  role: AccountRole;
  joinedAt: string;
};

export type ResetTicket = {
  resetToken: string;
};

export interface RecoveryPort {
  requestFindIdCode(email: string): Promise<ApiResponse<EmailCodeIssued>>;
  verifyFindIdCode(email: string, code: string): Promise<ApiResponse<FoundAccount[]>>;
  checkAccount(email: string): Promise<ApiResponse<AccountCheck>>;
  requestResetCode(email: string): Promise<ApiResponse<EmailCodeIssued>>;
  verifyResetCode(email: string, code: string): Promise<ApiResponse<ResetTicket>>;
  resetPassword(
    resetToken: string,
    newPassword: string,
    logoutOtherDevices: boolean
  ): Promise<ApiResponse<null>>;
}
