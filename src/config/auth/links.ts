import type { AccountRole, SignUpRole } from "@/service/auth/authPort";

/** 로그인 · 회원가입 · 계정 찾기 화면 주소 */
export const authLinks = {
  login: "/login",
  sellerLogin: "/login?type=seller",
  signup: "/signup",
  sellerSignup: "/seller/signup",
  findId: "/find-id",
  findPassword: "/find-password",
  home: "/",
  mypage: "/mypage",
  /** 셀러 가입 직후: 입점 신청 */
  sellerApply: "/seller/apply",
  /** 셀러 로그인 후: 내 쇼핑몰 관리 */
  studio: "/studio",
  /** 관리자(MANAGER) 로그인 후: 관리자 콘솔 */
  admin: "/admin",
  /** 관리자 전용 로그인 */
  adminLogin: "/admin/login",
} as const;

export function signupHref(role: SignUpRole) {
  return role === "SELLER" ? authLinks.sellerSignup : authLinks.signup;
}

/** 로그인 뒤 이동할 곳 — 서버가 준 role 로만 정한다 */
export function homeForRole(role: AccountRole) {
  if (role === "MANAGER") return authLinks.admin;
  return role === "SELLER" ? authLinks.studio : authLinks.home;
}

/** 가입 직후 이동할 곳 (가이드: 구매자 → 스토어 홈, 셀러 → 입점 신청) */
export function afterSignupHref(role: AccountRole) {
  return role === "SELLER" ? authLinks.sellerApply : authLinks.home;
}

/** 외부 주소로 튕기지 않게, 우리 사이트 안 경로만 돌아갈 곳으로 받는다 */
export function safeCallbackUrl(value: string | null | undefined): string | null {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return null;
  if (value.startsWith("/login") || value.startsWith("/signup")) return null;
  return value;
}
