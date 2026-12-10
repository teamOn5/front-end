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
   * accessToken 이 없으면(가짜 로그인) 진짜 API 를 부를 수 없어 가짜 데이터를 쓴다.
   */
  getMyProfile(accountUuid: string, accessToken?: string | null): Promise<ApiResponse<MyProfile>>;
}
