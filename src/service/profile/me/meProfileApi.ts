import type { UserViewer } from "@/lib/user/userViewer";
import { gatewayClient } from "@/service/gatewayClient";
import { mockOk } from "@/service/mockOk";
import { unsupported } from "@/service/unsupported";
import type { ApiResponse } from "@/types/response/apiResponse";

import type { MeProfilePort, MyAccountProfile, NicknameAvailability } from "./meProfilePort";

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
  contact: string | null;
};

/** PATCH /api/v1/profiles/me 요청 (UpdateProfileRequest). 보낸 값으로 통째로 바꾼다 */
type UpdateProfileBody = {
  nickname: string;
  displayName: string;
  imageRef: string | null;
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
      gradeLabel: null,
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
 * 진짜 user-service · auth-service
 * - GET/PATCH /api/v1/profiles/me, PATCH /api/v1/auth/password
 * - 닉네임 확인 · 휴대폰/이메일 인증 · 탈퇴 · 최근 본 콘텐츠는 백엔드 API 가 없다
 */
export const meProfileApi: MeProfilePort = {
  async getMe(viewer) {
    return toProfile(await gatewayClient.get<ProfileResponse>(PROFILE_PATH, auth(viewer)));
  },
  /**
   * user-service PATCH 는 "전체 교체"다: nickname · displayName 필수, imageRef · contact 를 빼면 지워진다.
   * 화면은 바꿀 값만 보내므로 지금 프로필을 먼저 읽어 합친 뒤 보낸다 (빈 문자열 = 지우기).
   */
  async updateMe(viewer, request) {
    const current = await gatewayClient.get<ProfileResponse>(PROFILE_PATH, auth(viewer));
    if (!current.data) return toProfile(current);
    const pick = (next: string | undefined, before: string | null) =>
      next === undefined ? before : next.trim() || null;
    const body: UpdateProfileBody = {
      nickname: request.nickname?.trim() || current.data.nickname,
      displayName: request.displayName?.trim() || current.data.displayName,
      imageRef: pick(request.imageRef, current.data.imageRef),
      contact: pick(request.contact, current.data.contact),
    };
    return toProfile(await gatewayClient.patch<ProfileResponse>(PROFILE_PATH, body, auth(viewer)));
  },
  checkNickname(viewer, nickname) {
    return gatewayClient.get<NicknameAvailability>("/api/v1/profiles/nicknames/availability", {
      ...auth(viewer),
      params: { nickname },
    });
  },
  async requestContactCode() {
    return unsupported("휴대폰 인증은 아직 지원하지 않아요.");
  },
  async verifyContactCode() {
    return unsupported("휴대폰 인증은 아직 지원하지 않아요.");
  },
  async requestEmailCode() {
    return unsupported("이메일 변경은 아직 지원하지 않아요.");
  },
  async verifyEmailCode() {
    return unsupported("이메일 변경은 아직 지원하지 않아요.");
  },
  changePassword(viewer, currentPassword, newPassword) {
    return gatewayClient.patch(
      "/api/v1/auth/password",
      { currentPassword, newPassword },
      auth(viewer)
    );
  },
  withdraw(viewer) {
    return gatewayClient.delete<null>("/api/v1/auth/me", auth(viewer));
  },
  async getRecentViews() {
    return mockOk([]);
  },
  async clearRecentViews() {
    return unsupported("시청 기록 삭제는 아직 지원하지 않아요.");
  },
};
