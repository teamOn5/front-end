"use server";

import { cookies } from "next/headers";

import { authApiMode } from "@/lib/apiMode";
import { OAUTH_STATE_COOKIE, oauthAuthorizeUrl } from "@/lib/auth/oauth";
import {
  EMAIL_CODE_PATTERN,
  emailProblem,
  loginIdProblem,
  passwordProblem,
} from "@/lib/auth/authRules";
import { LOGIN_REQUIRED_MESSAGE, responseErrorMessage } from "@/lib/api/apiErrors";
import type { ActionResult } from "@/lib/media/mediaTypes";
import { readSession } from "@/lib/session";
import { authService } from "@/service/auth";
import type {
  EmailCodeIssued,
  EmailCodeVerified,
  LoginIdAvailability,
  OAuthProvider,
  OtpPurpose,
  OtpVerified,
} from "@/service/auth/authPort";
import { recoveryService } from "@/service/auth/recovery";
import type { AccountCheck, FoundAccount, ResetTicket } from "@/service/auth/recovery/recoveryPort";
import type { ApiResponse } from "@/types/response/apiResponse";

/** auth-service 오류 코드 중 화면 문구를 다듬을 것 */
const CODE_MESSAGES: Record<string, string> = {
  AUTH4001: "인증 코드가 올바르지 않아요. 다시 확인해 주세요.",
  AUTH4002: "인증 코드가 만료됐어요. 코드를 다시 받아 주세요.",
  AUTH4040: "인증 요청을 찾을 수 없어요. 코드를 다시 받아 주세요.",
  AUTH4290: "잠시 후 인증 코드를 다시 요청해 주세요.",
  AUTH4291: "인증 시도 횟수를 넘었어요. 인증 코드를 다시 받아 주세요.",
  AUTH5021: "인증 메일을 보내지 못했어요. 잠시 후 다시 시도해 주세요.",
  AUTH4003: "이메일 인증을 다시 진행해 주세요. (인증이 만료됐을 수 있어요)",
  AUTH4041: "입력하신 이메일로 가입된 계정이 없어요.",
  AUTH4030: "이용할 수 없는 계정 상태예요. 고객센터로 문의해 주세요.",
};

function errorText<T>(response: ApiResponse<T>, fallback: string) {
  return CODE_MESSAGES[response.code] ?? responseErrorMessage(response, fallback);
}

/**
 * 아이디 찾기 · 비밀번호 재설정은 토큰 없이 부르는 공개 API 다.
 * 여기서 토큰 오류(AUTH4011)가 오면 서버에 아직 API 가 배포되지 않은 것이다.
 */
function recoveryResult<T>(response: ApiResponse<T>, fallback: string): ActionResult<T> {
  if (response.code === "AUTH4011") {
    return fail("아직 서버에 준비되지 않은 기능이에요. 잠시 후 다시 시도해 주세요.");
  }
  return toResult(response, fallback);
}

function toResult<T>(response: ApiResponse<T>, fallback: string): ActionResult<T> {
  if (response.status >= 200 && response.status < 300 && response.data !== null) {
    return { ok: true, data: response.data };
  }
  return { ok: false, message: errorText(response, fallback) };
}

function fail<T>(message: string): ActionResult<T> {
  return { ok: false, message };
}

/* ───────── 회원가입 이메일 인증 (auth-service) ───────── */

export async function requestSignUpEmailCodeAction(
  email: string
): Promise<ActionResult<EmailCodeIssued>> {
  const value = email.trim();
  const problem = emailProblem(value);
  if (problem) return fail(problem);
  return toResult(
    await authService().requestSignUpEmailCode(value),
    "인증 메일을 보내지 못했어요."
  );
}

export async function verifySignUpEmailCodeAction(
  email: string,
  code: string
): Promise<ActionResult<EmailCodeVerified>> {
  if (emailProblem(email.trim())) return fail("이메일을 다시 확인해 주세요.");
  if (!EMAIL_CODE_PATTERN.test(code.trim())) return fail("인증번호 6자리를 입력해 주세요.");
  return toResult(
    await authService().verifySignUpEmailCode(email.trim(), code.trim()),
    "인증에 실패했어요."
  );
}

/** (임시) 아이디 중복 확인 — 백엔드 API 가 없어 api 모드는 available=null */
export async function checkLoginIdAction(
  loginId: string
): Promise<ActionResult<LoginIdAvailability>> {
  const value = loginId.trim();
  const problem = loginIdProblem(value);
  if (problem) return fail(problem);
  return toResult(await authService().checkLoginId(value), "아이디를 확인하지 못했어요.");
}

/* ───────── 간편 로그인 (auth-service) ───────── */

/** 제공자 로그인 화면 주소를 만들고, 돌아왔을 때 확인할 state 를 쿠키에 담는다 */
export async function startSocialLoginAction(
  provider: OAuthProvider,
  signUpAs: "MEMBER" | "SELLER"
): Promise<ActionResult<string>> {
  const name = provider === "kakao" ? "카카오" : "구글";
  const state = crypto.randomUUID();
  const url = authApiMode() === "api" ? oauthAuthorizeUrl(provider, state) : null;
  if (!url) return fail(`${name} 간편 로그인은 준비 중이에요. 아이디로 진행해 주세요.`);
  // 백엔드는 간편 가입을 일반 회원으로만 만든다
  if (signUpAs === "SELLER") return fail("판매자 가입은 아이디로 진행해 주세요.");
  // 서버에 앱 키가 아직 없으면 503 이 온다. 그 화면으로 보내지 않는다 (키를 넣으면 그대로 동작)
  const reachable = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(5000) })
    .then((response) => response.status < 500)
    .catch(() => false);
  if (!reachable) return fail(`${name} 간편 로그인은 준비 중이에요. 아이디로 진행해 주세요.`);
  (await cookies()).set(OAUTH_STATE_COOKIE, `${provider}:${state}`, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  return { ok: true, data: url };
}

/* ───────── 아이디 찾기 · 비밀번호 재설정 (auth-service) ───────── */

export async function requestFindIdCodeAction(
  email: string
): Promise<ActionResult<EmailCodeIssued>> {
  const problem = emailProblem(email.trim());
  if (problem) return fail(problem);
  return recoveryResult(
    await recoveryService().requestFindIdCode(email.trim()),
    "인증 메일을 보내지 못했어요."
  );
}

export async function verifyFindIdCodeAction(
  email: string,
  code: string
): Promise<ActionResult<FoundAccount[]>> {
  if (!EMAIL_CODE_PATTERN.test(code.trim())) return fail("인증번호 6자리를 입력해 주세요.");
  return recoveryResult(
    await recoveryService().verifyFindIdCode(email.trim(), code.trim()),
    "아이디를 찾지 못했어요."
  );
}

export async function checkAccountAction(email: string): Promise<ActionResult<AccountCheck>> {
  const problem = emailProblem(email.trim());
  if (problem) return fail(problem);
  return recoveryResult(
    await recoveryService().checkAccount(email.trim()),
    "계정을 확인하지 못했어요."
  );
}

export async function requestResetCodeAction(
  email: string
): Promise<ActionResult<EmailCodeIssued>> {
  const problem = emailProblem(email.trim());
  if (problem) return fail(problem);
  return recoveryResult(
    await recoveryService().requestResetCode(email.trim()),
    "인증 메일을 보내지 못했어요."
  );
}

export async function verifyResetCodeAction(
  email: string,
  code: string
): Promise<ActionResult<ResetTicket>> {
  if (!EMAIL_CODE_PATTERN.test(code.trim())) return fail("인증번호 6자리를 입력해 주세요.");
  return recoveryResult(
    await recoveryService().verifyResetCode(email.trim(), code.trim()),
    "인증에 실패했어요."
  );
}

/** 재설정하면 백엔드가 그 계정의 모든 기기를 로그아웃시킨다 */
export async function resetPasswordAction(
  email: string,
  resetToken: string,
  newPassword: string
): Promise<ActionResult<null>> {
  const emailIssue = emailProblem(email.trim());
  if (emailIssue) return fail(emailIssue);
  const problem = passwordProblem(newPassword);
  if (problem) return fail(problem);
  const response = await recoveryService().resetPassword(email.trim(), resetToken, newPassword);
  if (response.status >= 200 && response.status < 300) return { ok: true, data: null };
  if (response.code === "AUTH4011") return recoveryResult(response, "");
  return fail(errorText(response, "비밀번호를 바꾸지 못했어요."));
}

/* ───────── 일반 OTP (로그인한 계정 본인 확인) ───────── */

async function currentAccountUuid() {
  const session = await readSession();
  return session?.accountUuid ?? null;
}

/** 로그인한 계정 이메일로 OTP 6자리를 보낸다 */
export async function issueOtpAction(
  email: string,
  purpose: OtpPurpose
): Promise<ActionResult<null>> {
  const accountUuid = await currentAccountUuid();
  if (!accountUuid) return fail(LOGIN_REQUIRED_MESSAGE);
  const problem = emailProblem(email.trim());
  if (problem) return fail(problem);
  const response = await authService().issueOtp({ accountUuid, email: email.trim(), purpose });
  if (response.status >= 200 && response.status < 300) return { ok: true, data: null };
  return fail(errorText(response, "인증 메일을 보내지 못했어요."));
}

export async function verifyOtpAction(
  email: string,
  purpose: OtpPurpose,
  code: string
): Promise<ActionResult<OtpVerified>> {
  const accountUuid = await currentAccountUuid();
  if (!accountUuid) return fail(LOGIN_REQUIRED_MESSAGE);
  if (!EMAIL_CODE_PATTERN.test(code.trim())) return fail("인증번호 6자리를 입력해 주세요.");
  return toResult(
    await authService().verifyOtp({ accountUuid, email: email.trim(), purpose, code: code.trim() }),
    "인증에 실패했어요."
  );
}
