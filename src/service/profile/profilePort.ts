import type { ApiResponse } from "@/types/response/apiResponse";

export type MyProfile = {
  accountUuid: string;
  /** 헤더 이름 칩 등에 보여 줄 이름 (user-service displayName) */
  name: string;
};

/** user-service 프로필. 화면은 이 약속만 보고 쓴다. */
export interface ProfilePort {
  /**
   * 내 프로필 (GET /api/v1/profiles/me).
   * 진짜 모드에서 accessToken 이 없으면(가짜 로그인) "로그인 필요" 실패다.
   */
  getMyProfile(accountUuid: string, accessToken?: string | null): Promise<ApiResponse<MyProfile>>;
}
