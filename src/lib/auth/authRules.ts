/**
 * 로그인 · 회원가입 입력 규칙 (화면과 서버 쪽이 같이 쓴다)
 * - 서버(auth-service SignUpService) 규칙: 아이디 영문·숫자·._- 4~50자, 비밀번호 8~72자, 이메일 @ 포함·공백 X·254자 이하
 * - 비밀번호는 디자인 안내(10~20자, 3종 이상 조합)대로 화면에서 더 엄격하게 받는다. 서버 범위(8~72) 안이다.
 */
import type { AccountRole, SignUpRole } from "@/service/auth/authPort";

export const LOGIN_ID_PATTERN = /^[A-Za-z0-9._-]{4,50}$/;
export const EMAIL_CODE_PATTERN = /^\d{6}$/;

export const AUTH_LIMITS = {
  emailMax: 254,
  passwordMin: 10,
  passwordMax: 20,
  nicknameMax: 20,
  displayNameMax: 30,
} as const;

export function loginIdProblem(loginId: string): string | null {
  if (!loginId) return "아이디를 입력해 주세요.";
  if (!LOGIN_ID_PATTERN.test(loginId)) return "영문, 숫자, . _ - 로 4~50자 입력해 주세요.";
  return null;
}

export function emailProblem(email: string): string | null {
  if (!email) return "이메일을 입력해 주세요.";
  if (
    email.length > AUTH_LIMITS.emailMax ||
    /\s/.test(email) ||
    !/^[^@]+@[^@]+\.[^@]+$/.test(email)
  ) {
    return "올바른 이메일 주소를 입력해 주세요.";
  }
  return null;
}

/** 비밀번호 조건 3개 (디자인의 체크 목록 순서) */
export function passwordChecks(password: string) {
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((rule) => rule.test(password));
  return {
    length:
      password.length >= AUTH_LIMITS.passwordMin && password.length <= AUTH_LIMITS.passwordMax,
    mixedCase: /[a-z]/.test(password) && /[A-Z]/.test(password),
    digitSymbol: /\d/.test(password) && /[^A-Za-z0-9]/.test(password),
    kindCount: kinds.length,
  };
}

/** 0~4 단계 보안 강도 */
export function passwordStrength(password: string): 0 | 1 | 2 | 3 | 4 {
  if (!password) return 0;
  const checks = passwordChecks(password);
  let score = Math.min(checks.kindCount, 3);
  if (checks.length) score += 1;
  return Math.max(1, Math.min(4, score)) as 1 | 2 | 3 | 4;
}

export const STRENGTH_LABELS = ["", "위험 (낮음)", "보통", "양호", "안전 (적정 수준)"] as const;

export function passwordProblem(password: string): string | null {
  if (!password) return "비밀번호를 입력해 주세요.";
  const checks = passwordChecks(password);
  if (!checks.length) return "10자 이상 20자 이하로 입력해 주세요.";
  if (checks.kindCount < 3) return "대문자·소문자·숫자·특수문자 중 3종 이상 조합해 주세요.";
  return null;
}

/** 숫자만 남겨 010-0000-0000 모양으로 */
export function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length < 4) return digits;
  if (digits.length < 8) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
}

export function phoneProblem(phone: string): string | null {
  if (!phone) return "휴대폰 번호를 입력해 주세요.";
  if (!/^01\d-?\d{3,4}-?\d{4}$/.test(phone)) return "휴대폰 번호를 확인해 주세요.";
  return null;
}

/**
 * 서버가 준 role 문자열 → 계정 종류. 비어 있거나 모르는 값은 가장 낮은 권한인 MEMBER.
 * auth-service 의 관리자 역할은 MANAGER 다. 혹시 ADMIN 으로 오면 같은 관리자로 본다.
 */
export function toAccountRole(value: string | null | undefined): AccountRole {
  const upper = value?.trim().toUpperCase();
  if (upper === "ADMIN") return "MANAGER";
  return upper === "SELLER" || upper === "MANAGER" ? upper : "MEMBER";
}

/** 관리자(/admin) 화면에 들어갈 수 있는 계정인지 */
export function isAdminRole(role: AccountRole | null | undefined) {
  return role === "MANAGER";
}

export function isSignUpRole(value: unknown): value is SignUpRole {
  return value === "MEMBER" || value === "SELLER";
}
