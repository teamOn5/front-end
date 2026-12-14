import type { UserViewer } from "@/lib/user/userViewer";
import type { ApiResponse } from "@/types/response/apiResponse";

/**
 * 내 프로필 (마이페이지).
 * user-service GET/PATCH /api/v1/profiles/me 응답(ProfileResponse)에 있는 값 + 화면에만 있는 값.
 * 백엔드 응답에 아직 없는 값은 meProfileApi.ts 에서 null 로 채운다.
 */
export type MyAccountProfile = {
  accountUuid: string;
  nickname: string;
  displayName: string;
  /** user-service imageRef. 화면에서는 이미지 주소로 쓴다 */
  imageUrl: string | null;
  gradeLabel: string | null;
  /** 휴대폰 번호 (user-service contact) */
  contact: string | null;
  /** (응답에 없음) 로그인 아이디 */
  loginId: string | null;
  /** (응답에 없음) 이메일 */
  email: string | null;
  /** (응답에 없음) 가입일 */
  joinedAt: string | null;
  /** (응답에 없음) 소셜 연동 (KAKAO 등) */
  socialProvider: string | null;
  /** (응답에 없음) 본인인증 완료 여부 */
  identityVerified: boolean | null;
  /** (응답에 없음) 마지막 정보 변경일 */
  updatedAt: string | null;
};

/** PATCH /api/v1/profiles/me — null(필드 없음)이면 그대로 둔다 */
export type UpdateMyProfileRequest = {
  nickname?: string;
  displayName?: string;
  imageRef?: string;
  contact?: string;
};

/** available=null 은 확인 API 가 없어 저장할 때 알 수 있다는 뜻 */
export type NicknameAvailability = { nickname: string; available: boolean | null };

export type VerificationIssued = { expiresInSeconds: number };

/** 최근 본 콘텐츠 (숏폼 & 상품) */
export type RecentView = {
  id: string;
  type: "SHORTFORM" | "PRODUCT";
  title: string;
  thumbnailUrl: string | null;
  href: string;
  /** 숏폼 길이(초) */
  durationSec: number | null;
  /** 숏폼 조회수 */
  viewCount: number | null;
  /** 상품 가격 */
  price: number | null;
  viewedAt: string;
};

/** user-service 내 프로필 + (임시) 계정 보안 기능 */
export interface MeProfilePort {
  getMe(viewer: UserViewer): Promise<ApiResponse<MyAccountProfile>>;
  updateMe(
    viewer: UserViewer,
    request: UpdateMyProfileRequest
  ): Promise<ApiResponse<MyAccountProfile>>;
  /** GET /api/v1/profiles/nicknames/availability */
  checkNickname(viewer: UserViewer, nickname: string): Promise<ApiResponse<NicknameAvailability>>;
  /** (임시) 휴대폰 변경 인증번호 */
  requestContactCode(viewer: UserViewer, contact: string): Promise<ApiResponse<VerificationIssued>>;
  verifyContactCode(viewer: UserViewer, contact: string, code: string): Promise<ApiResponse<null>>;
  /** (임시) 이메일 변경 보안 코드 */
  requestEmailCode(viewer: UserViewer, email: string): Promise<ApiResponse<VerificationIssued>>;
  verifyEmailCode(viewer: UserViewer, email: string, code: string): Promise<ApiResponse<null>>;
  /** (임시) 비밀번호 변경 */
  changePassword(
    viewer: UserViewer,
    currentPassword: string,
    newPassword: string
  ): Promise<ApiResponse<null>>;
  /** (임시) 회원 탈퇴 신청 */
  withdraw(viewer: UserViewer): Promise<ApiResponse<null>>;
  /** (임시) 최근 본 콘텐츠 */
  getRecentViews(viewer: UserViewer): Promise<ApiResponse<RecentView[]>>;
  /** (임시) 시청 기록 전체 삭제 */
  clearRecentViews(viewer: UserViewer): Promise<ApiResponse<null>>;
}
