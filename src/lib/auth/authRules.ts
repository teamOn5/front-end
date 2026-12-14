/**
 * 로그인 · 회원가입 입력 규칙 (화면과 서버 쪽이 같이 쓴다)
 * 백엔드(auth-service SignUpPolicy · user-service Nickname)와 규칙이 다르면 백엔드를 따른다.
 * - 아이디: 영문·숫자·._- 4~50자
 * - 비밀번호: 8자 이상, 72바이트 이하, 공백 X, 대문자·소문자·숫자·특수문자 중 3종류 이상
 * - 이메일: @ 포함, 공백 X, 254자 이하
 * - 닉네임: 한글·영문·숫자·_ 2~20자 / 이름: 50자 이하 / 연락처: 100자 이하
 */
import type { AccountRole, SignUpRole } from "@/service/auth/authPort";

export const LOGIN_ID_PATTERN = /^[A-Za-z0-9._-]{4,50}$/;
export const EMAIL_CODE_PATTERN = /^\d{6}$/;
/** user-service Nickname 규칙 그대로 */
export const NICKNAME_PATTERN = /^[가-힣a-zA-Z0-9_]{2,20}$/;

export const AUTH_LIMITS = {
  emailMax: 254,
  passwordMin: 8,
  /** BCrypt 한계. 글자 수가 아니라 UTF-8 바이트 수다 */
  passwordMaxBytes: 72,
  nicknameMax: 20,
  displayNameMax: 50,
  contactMax: 100,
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

function utf8Bytes(value: string) {
  return new TextEncoder().encode(value).length;
}

/** 대문자 · 소문자 · 숫자 · 특수문자(공백 아닌 ASCII 기호) 중 몇 종류인지 (백엔드 characterTypes 와 같다) */
function characterKinds(password: string) {
  return [/[A-Z]/, /[a-z]/, /\d/, /[!-/:-@[-`{-~]/].filter((rule) => rule.test(password)).length;
}

/** 비밀번호 조건 (디자인의 체크 목록 순서) */
export function passwordChecks(password: string) {
  return {
    length:
      password.length >= AUTH_LIMITS.passwordMin &&
      utf8Bytes(password) <= AUTH_LIMITS.passwordMaxBytes,
    mixedCase: /[a-z]/.test(password) && /[A-Z]/.test(password),
    digitSymbol: /\d/.test(password) && /[^A-Za-z0-9\s]/.test(password),
    noSpace: !/\s/.test(password),
    kindCount: characterKinds(password),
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

/** 백엔드 SignUpPolicy 와 같은 순서 · 같은 뜻의 문구 */
export function passwordProblem(password: string): string | null {
  if (!password) return "비밀번호를 입력해 주세요.";
  const checks = passwordChecks(password);
  if (password.length < AUTH_LIMITS.passwordMin) return "비밀번호는 8자 이상이어야 합니다.";
  if (!checks.length) return "비밀번호가 너무 깁니다. (최대 72바이트)";
  if (!checks.noSpace) return "비밀번호에는 공백을 넣을 수 없습니다.";
  if (checks.kindCount < 3) {
    return "영문 대문자, 영문 소문자, 숫자, 특수문자 중 3종류 이상을 조합해 주세요.";
  }
  return null;
}

export function nicknameProblem(nickname: string): string | null {
  if (!nickname) return "닉네임을 입력해 주세요.";
  if (!NICKNAME_PATTERN.test(nickname)) {
    return "닉네임은 2~20자의 한글, 영문, 숫자, _ 만 사용할 수 있습니다.";
  }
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

/** 판매자 화면(/studio · 입점 신청)에 들어갈 수 있는 계정인지. 게이트웨이의 셀러 API 기준과 같다 */
export function canUseStudio(role: AccountRole | null | undefined) {
  return role === "SELLER" || role === "MANAGER";
}

export function isSignUpRole(value: unknown): value is SignUpRole {
  return value === "MEMBER" || value === "SELLER";
}
