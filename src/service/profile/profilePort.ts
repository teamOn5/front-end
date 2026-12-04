import type { ApiResponse } from "@/types/response/apiResponse";

export type MyProfile = {
  accountUuid: string;
  name: string;
};

/** user-service 프로필. 화면은 이 약속만 보고 쓴다. */
export interface ProfilePort {
  getMyProfile(accountUuid: string): Promise<ApiResponse<MyProfile>>;
}
