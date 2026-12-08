"use server";

import {
  EMAIL_CODE_PATTERN,
  emailProblem,
  loginIdProblem,
  passwordProblem,
} from "@/lib/auth/authRules";
import type { ActionResult } from "@/lib/media/mediaTypes";
import { authService } from "@/service/auth";
import type {
  EmailCodeIssued,
  EmailCodeVerified,
  LoginIdAvailability,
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
};

function toResult<T>(response: ApiResponse<T>, fallback: string): ActionResult<T> {
  if (response.status >= 200 && response.status < 300 && response.data !== null) {
    return { ok: true, data: response.data };
  }
  return { ok: false, message: CODE_MESSAGES[response.code] ?? (response.message || fallback) };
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

/* ───────── (임시) 아이디 찾기 · 비밀번호 재설정 ───────── */

export async function requestFindIdCodeAction(
  email: string
): Promise<ActionResult<EmailCodeIssued>> {
  const problem = emailProblem(email.trim());
  if (problem) return fail(problem);
  return toResult(
    await recoveryService().requestFindIdCode(email.trim()),
    "인증 메일을 보내지 못했어요."
  );
}

export async function verifyFindIdCodeAction(
  email: string,
  code: string
): Promise<ActionResult<FoundAccount[]>> {
  if (!EMAIL_CODE_PATTERN.test(code.trim())) return fail("인증번호 6자리를 입력해 주세요.");
  return toResult(
    await recoveryService().verifyFindIdCode(email.trim(), code.trim()),
    "아이디를 찾지 못했어요."
  );
}

export async function checkAccountAction(email: string): Promise<ActionResult<AccountCheck>> {
  const problem = emailProblem(email.trim());
  if (problem) return fail(problem);
  return toResult(await recoveryService().checkAccount(email.trim()), "계정을 확인하지 못했어요.");
}

export async function requestResetCodeAction(
  email: string
): Promise<ActionResult<EmailCodeIssued>> {
  const problem = emailProblem(email.trim());
  if (problem) return fail(problem);
  return toResult(
    await recoveryService().requestResetCode(email.trim()),
    "인증 메일을 보내지 못했어요."
  );
}

export async function verifyResetCodeAction(
  email: string,
  code: string
): Promise<ActionResult<ResetTicket>> {
  if (!EMAIL_CODE_PATTERN.test(code.trim())) return fail("인증번호 6자리를 입력해 주세요.");
  return toResult(
    await recoveryService().verifyResetCode(email.trim(), code.trim()),
    "인증에 실패했어요."
  );
}

export async function resetPasswordAction(
  resetToken: string,
  newPassword: string,
  logoutOtherDevices: boolean
): Promise<ActionResult<null>> {
  const problem = passwordProblem(newPassword);
  if (problem) return fail(problem);
  const response = await recoveryService().resetPassword(
    resetToken,
    newPassword,
    logoutOtherDevices
  );
  if (response.status >= 200 && response.status < 300) return { ok: true, data: null };
  return fail(CODE_MESSAGES[response.code] ?? (response.message || "비밀번호를 바꾸지 못했어요."));
}
