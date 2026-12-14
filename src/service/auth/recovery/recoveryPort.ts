import type { ApiResponse } from "@/types/response/apiResponse";

import type { AccountRole, EmailCodeIssued } from "../authPort";

/**
 * 아이디 찾기 · 비밀번호 재설정 (auth-service AccountRecovery).
 * - POST /api/v1/auth/find-id/email-code → POST /api/v1/auth/find-id
 * - POST /api/v1/auth/password-reset/email-code → /password-reset/email-code/verify → /password-reset
 */
export type SocialProvider = "KAKAO" | "GOOGLE";

export type FoundAccount = {
  /** 앞쪽 절반만 보이는 아이디 (예: buy****) */
  maskedLoginId: string;
  /** 가입 시각 (ISO, UTC) */
  joinedAt: string;
  /** 백엔드 응답에 없다 → null 이면 화면에 안 보여 준다 */
  role: AccountRole | null;
  /** 백엔드 응답에 없다 (소셜 로그인 미지원) */
  linkedProvider: SocialProvider | null;
};

/**
 * 계정 확인 결과. auth-service 에는 "계정 확인" API 가 따로 없어서
 * api 모드에서는 이메일 형식만 확인하고 role · joinedAt 은 null 이다.
 * 가입된 계정인지는 보안코드를 보낼 때(AUTH4041) 백엔드가 알려 준다.
 */
export type AccountCheck = {
  role: AccountRole | null;
  joinedAt: string | null;
};

export type ResetTicket = {
  resetToken: string;
  expiresInSeconds: number;
};

export interface RecoveryPort {
  requestFindIdCode(email: string): Promise<ApiResponse<EmailCodeIssued>>;
  verifyFindIdCode(email: string, code: string): Promise<ApiResponse<FoundAccount[]>>;
  checkAccount(email: string): Promise<ApiResponse<AccountCheck>>;
  requestResetCode(email: string): Promise<ApiResponse<EmailCodeIssued>>;
  verifyResetCode(email: string, code: string): Promise<ApiResponse<ResetTicket>>;
  /** 재설정하면 백엔드가 그 계정의 모든 기기를 로그아웃시킨다 */
  resetPassword(email: string, resetToken: string, newPassword: string): Promise<ApiResponse<null>>;
}
