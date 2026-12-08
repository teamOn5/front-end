import type { UserViewer } from "@/lib/user/userViewer";
import { gatewayClient } from "@/service/gatewayClient";
import type { ApiResponse } from "@/types/response/apiResponse";

import type { MeProfilePort, MyAccountProfile, RecentView } from "./meProfilePort";

const PROFILE_PATH = "/api/v1/profiles/me";

function auth({ accessToken }: UserViewer) {
  return { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined };
}

/** user-service ProfileResponse */
type ProfileResponse = {
  accountUuid: string;
  nickname: string;
  displayName: string;
  imageRef: string | null;
  gradeLabel: string | null;
  contact: string | null;
};

/** 응답에 없는 값은 null 로 채운다 (백엔드가 필드를 추가하면 여기만 고친다) */
function toProfile(response: ApiResponse<ProfileResponse>): ApiResponse<MyAccountProfile> {
  const data = response.data;
  if (!data) return { ...response, data: null };
  return {
    ...response,
    data: {
      accountUuid: data.accountUuid,
      nickname: data.nickname,
      displayName: data.displayName,
      imageUrl: data.imageRef,
      gradeLabel: data.gradeLabel,
      contact: data.contact,
      loginId: null,
      email: null,
      joinedAt: null,
      socialProvider: null,
      identityVerified: null,
      updatedAt: null,
    },
  };
}

/**
 * 진짜 user-service
 * - 완료: GET/PATCH /api/v1/profiles/me
 * - (임시 경로) 닉네임 확인·휴대폰/이메일 인증·비밀번호·탈퇴·최근 본 콘텐츠는 백엔드 API 가 아직 없다
 */
export const meProfileApi: MeProfilePort = {
  async getMe(viewer) {
    return toProfile(await gatewayClient.get<ProfileResponse>(PROFILE_PATH, auth(viewer)));
  },
  async updateMe(viewer, request) {
    return toProfile(
      await gatewayClient.patch<ProfileResponse>(PROFILE_PATH, request, auth(viewer))
    );
  },
  checkNickname(viewer, nickname) {
    return gatewayClient.get(`${PROFILE_PATH}/nickname-availability`, {
      ...auth(viewer),
      params: { nickname },
    });
  },
  requestContactCode(viewer, contact) {
    return gatewayClient.post(
      `${PROFILE_PATH}/contact/verification-codes`,
      { contact },
      auth(viewer)
    );
  },
  verifyContactCode(viewer, contact, code) {
    return gatewayClient.post(
      `${PROFILE_PATH}/contact/verifications`,
      { contact, code },
      auth(viewer)
    );
  },
  requestEmailCode(viewer, email) {
    return gatewayClient.post(`${PROFILE_PATH}/email/verification-codes`, { email }, auth(viewer));
  },
  verifyEmailCode(viewer, email, code) {
    return gatewayClient.post(`${PROFILE_PATH}/email/verifications`, { email, code }, auth(viewer));
  },
  changePassword(viewer, currentPassword, newPassword) {
    return gatewayClient.patch(
      "/api/v1/auth/password",
      { currentPassword, newPassword },
      auth(viewer)
    );
  },
  withdraw(viewer) {
    return gatewayClient.post("/api/v1/auth/withdrawals", {}, auth(viewer));
  },
  getRecentViews(viewer) {
    return gatewayClient.get<RecentView[]>(`${PROFILE_PATH}/recent-views`, auth(viewer));
  },
  clearRecentViews(viewer) {
    return gatewayClient.delete<null>(`${PROFILE_PATH}/recent-views`, auth(viewer));
  },
};
