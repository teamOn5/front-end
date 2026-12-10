import type { ApiResponse } from "@/types/response/apiResponse";

/**
 * 계정 종류 (auth-service AccountRole). 상점 안 역할(ShopRole: OWNER/STAFF)과 다르다.
 * 가입으로 만들 수 있는 건 MEMBER·SELLER 뿐이고 MANAGER 는 개발자가 DB 에서 만든다.
 */
export type AccountRole = "MEMBER" | "SELLER" | "MANAGER";
export type SignUpRole = Exclude<AccountRole, "MANAGER">;

/** POST /api/v1/auth/login · /refresh 응답 (TokenResponse) */
export type TokenData = {
  accountUuid: string;
  accessToken: string;
  refreshToken: string;
  accessExpiresInSeconds: number;
  refreshExpiresInSeconds: number;
  /** PR 머지 전 서버에는 없을 수 있다 → MEMBER 로 본다 */
  role?: string | null;
};

/** POST /api/v1/auth/signup 요청 (SignUpRequest) */
export type SignUpRequest = {
  role: SignUpRole;
  loginId: string;
  password: string;
  email: string;
  nickname: string;
  displayName: string;
  contact: string;
  emailVerificationToken: string;
};

/** POST /api/v1/auth/signup 응답 (SignUpResponse). accountUuid 는 access JWT 의 sub 에 있다. */
export type SignUpData = {
  accessToken: string;
  refreshToken: string;
  role?: string | null;
};

/** POST /api/v1/auth/signup/email-code 응답 */
export type EmailCodeIssued = {
  expiresInSeconds: number;
  resendAfterSeconds: number;
};

/** POST /api/v1/auth/signup/email-code/verify 응답 */
export type EmailCodeVerified = {
  verificationToken: string;
  expiresInSeconds: number;
};

/** OTP 용도 (배포된 auth-service IssueOtpRequest.purpose 는 SIGN_UP · LOGIN 두 가지뿐) */
export type OtpPurpose = "SIGN_UP" | "LOGIN";

/** POST /api/v1/auth/otp · /otp/verify 요청 */
export type OtpRequest = {
  accountUuid: string;
  email: string;
  purpose: OtpPurpose;
};

/** POST /api/v1/auth/otp/verify 응답 */
export type OtpVerified = {
  accountUuid: string;
  purpose: OtpPurpose;
};

/** 소셜 로그인 제공자 (POST /api/v1/auth/oauth/{provider}) */
export type OAuthProvider = "kakao" | "google";

/** (임시) 아이디 중복 확인. auth-service 에 API 가 없어 api 모드에서는 available=null */
export type LoginIdAvailability = {
  loginId: string;
  available: boolean | null;
};

/** auth-service: 가입 · 로그인 · 토큰 갱신 · 로그아웃 · 가입 이메일 인증 · 일반 OTP · 소셜 로그인 */
export interface AuthPort {
  login(loginId: string, password: string): Promise<ApiResponse<TokenData>>;
  signUp(request: SignUpRequest): Promise<ApiResponse<SignUpData>>;
  refresh(refreshToken: string): Promise<ApiResponse<TokenData>>;
  logout(accessToken: string): Promise<ApiResponse<null>>;
  requestSignUpEmailCode(email: string): Promise<ApiResponse<EmailCodeIssued>>;
  verifySignUpEmailCode(email: string, code: string): Promise<ApiResponse<EmailCodeVerified>>;
  checkLoginId(loginId: string): Promise<ApiResponse<LoginIdAvailability>>;
  /** 일반 OTP 발급: 계정 이메일로 6자리 코드를 보낸다 (응답 data 없음) */
  issueOtp(request: OtpRequest): Promise<ApiResponse<null>>;
  /** 일반 OTP 검증 */
  verifyOtp(request: OtpRequest & { code: string }): Promise<ApiResponse<OtpVerified>>;
  /** 소셜 로그인 · 연동. (임시) auth-service 에 아직 API 가 없다 → 준비 중 실패 */
  oauthLogin(provider: OAuthProvider, authorizationCode: string): Promise<ApiResponse<TokenData>>;
}
