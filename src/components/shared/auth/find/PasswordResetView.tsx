"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";

import {
  checkAccountAction,
  requestResetCodeAction,
  resetPasswordAction,
  verifyResetCodeAction,
} from "@/actions/auth/authActions";
import { authLinks } from "@/config/auth/links";
import { passwordProblem } from "@/lib/auth/authRules";
import { cn } from "@/lib/cn";
import type { SignUpRole } from "@/service/auth/authPort";
import type { AccountCheck } from "@/service/auth/recovery/recoveryPort";

import { AuthIcon } from "../AuthIcon";
import {
  CheckBox,
  FieldMessage,
  FormAlert,
  formatSeconds,
  inputClass,
  PasswordInput,
  sideButtonClass,
  useCountdown,
} from "../form/authFormUi";
import { PasswordStrength } from "../form/PasswordStrength";

const accountLabel = {
  MEMBER: "일반 쇼퍼 계정",
  SELLER: "판매자 / 라이브 크리에이터 계정",
  MANAGER: "관리자 계정",
} as const;

const notices = [
  // 백엔드 정책 기준 문구 (auth-service SignUpPolicy · AccountRecoveryService)
  "비밀번호는 8자 이상, 공백 없이 영문 대문자·소문자·숫자·특수문자 중 3종류 이상을 조합해 주세요.",
  "생년월일, 전화번호 뒷자리 등 타인이 유추하기 쉬운 개인정보는 비밀번호에 포함하지 마세요.",
  "비밀번호를 재설정하면 로그인된 모든 기기에서 자동으로 로그아웃됩니다.",
];

type Message = { tone: "error" | "hint" | "success"; text: string } | null;

/**
 * 비밀번호 재설정: 계정 확인 → 이메일 보안코드 → 새 비밀번호.
 * auth-service: /password-reset/email-code → /password-reset/email-code/verify → /password-reset
 * 재설정하면 백엔드가 모든 기기를 로그아웃시킨다 (선택 불가 → 체크박스는 항상 켜짐).
 */
export function PasswordResetView({ initialRole }: { initialRole: SignUpRole }) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [account, setAccount] = useState<AccountCheck | null>(null);
  const [accountMessage, setAccountMessage] = useState<Message>(null);
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [codeMessage, setCodeMessage] = useState<Message>(null);
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [formError, setFormError] = useState("");
  const [pending, startTransition] = useTransition();
  const resend = useCountdown();
  const validity = useCountdown();

  const loginHref = initialRole === "SELLER" ? authLinks.sellerLogin : authLinks.login;

  function checkAccount() {
    startTransition(async () => {
      const result = await checkAccountAction(email);
      if (!result.ok) {
        setAccount(null);
        setAccountMessage({ tone: "error", text: result.message });
        return;
      }
      setAccount(result.data);
      setAccountMessage(null);
    });
  }

  function sendCode() {
    startTransition(async () => {
      const result = await requestResetCodeAction(email);
      if (!result.ok) {
        setCodeMessage({ tone: "error", text: result.message });
        return;
      }
      setCodeSent(true);
      setCode("");
      resend.start(result.data.resendAfterSeconds);
      validity.start(result.data.expiresInSeconds);
      setCodeMessage({ tone: "hint", text: "보안코드 6자리를 가입 이메일로 보냈어요." });
    });
  }

  function verifyCode() {
    startTransition(async () => {
      const result = await verifyResetCodeAction(email, code);
      if (!result.ok) {
        setCodeMessage({ tone: "error", text: result.message });
        return;
      }
      setResetToken(result.data.resetToken);
      validity.stop();
      setCodeMessage({
        tone: "success",
        text: "본인인증이 완료됐어요. 새 비밀번호를 입력해 주세요.",
      });
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    if (!account) return setFormError("가입 이메일로 계정을 먼저 확인해 주세요.");
    if (!resetToken) return setFormError("이메일 보안코드 인증을 완료해 주세요.");
    const problem = passwordProblem(password);
    if (problem) return setFormError(problem);
    if (password !== confirm) return setFormError("새 비밀번호가 일치하지 않아요.");

    startTransition(async () => {
      const result = await resetPasswordAction(email, resetToken, password);
      if (!result.ok) {
        setFormError(result.message);
        return;
      }
      router.replace(`${loginHref}${loginHref.includes("?") ? "&" : "?"}reset=done`);
    });
  }

  const matches = confirm.length > 0 && confirm === password;

  return (
    <div className="space-y-5">
      {/* 제목 카드 */}
      <div className="flex items-start justify-between gap-4 rounded-[22px] border border-neutral-200 bg-white px-5 py-6 sm:px-7 sm:py-7">
        <div className="min-w-0">
          <h1 className="text-xl text-neutral sm:text-2xl">비밀번호 재설정</h1>
          <p className="mt-2 text-[13px] leading-6 break-keep text-neutral-500 sm:text-sm">
            가입하신 계정(이메일)을 확인하고 본인인증을 거쳐 안전하게 새 비밀번호를 설정하실 수
            있습니다.
          </p>
        </div>
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="더보기"
            aria-expanded={menuOpen}
            className="flex size-11 items-center justify-center rounded-xl border border-tertiary bg-[#f0faf2] text-neutral hover:border-secondary-300"
          >
            <AuthIcon name="dots" size={18} />
          </button>
          {menuOpen && (
            <ul className="absolute top-12 right-0 z-10 w-40 overflow-hidden rounded-xl border border-neutral-200 bg-white py-1 text-[13px] shadow-lg">
              <li>
                <Link href={authLinks.findId} className="block px-4 py-2.5 hover:bg-neutral-100">
                  아이디 찾기
                </Link>
              </li>
              <li>
                <Link href={loginHref} className="block px-4 py-2.5 hover:bg-neutral-100">
                  로그인
                </Link>
              </li>
            </ul>
          )}
        </div>
      </div>

      {/* 본문 카드 */}
      {/* method="post": 화면 스크립트가 아직 안 붙었을 때(느린 연결 · 개발 서버 차단) 브라우저가 폼을 그냥 보내도 아이디·비밀번호가 주소창(?password=…)에 남지 않게 */}
      <form
        method="post"
        onSubmit={handleSubmit}
        noValidate
        className="rounded-[22px] border border-neutral-200 bg-white px-5 py-7 sm:px-8 sm:py-9"
      >
        <div>
          <label htmlFor="reset-email" className="mb-2 block text-sm text-neutral">
            가입 이메일(아이디) <span className="text-danger">*</span>
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <input
                id="reset-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setAccount(null);
                  setResetToken(null);
                  setCodeSent(false);
                  setCodeMessage(null);
                }}
                placeholder="livepick.creator@livepick.com"
                className={cn(inputClass, "pr-11")}
              />
              <AuthIcon
                name="mail"
                size={17}
                className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-neutral-400"
              />
            </div>
            <button
              type="button"
              onClick={checkAccount}
              disabled={pending || !email.trim()}
              className={cn(sideButtonClass, "flex items-center justify-center gap-1.5 sm:px-5")}
            >
              <AuthIcon name="userCheck" size={16} />
              계정 확인
            </button>
          </div>
          {account && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-tertiary bg-[#f0faf2] px-4 py-3 text-[12.5px] sm:px-5">
              <p className="break-keep text-neutral">
                {account.role
                  ? `계정 정보가 확인되었습니다: ${accountLabel[account.role]}`
                  : "이메일이 확인되었습니다. 보안코드를 받아 본인인증을 진행해 주세요."}
              </p>
              {account.joinedAt && (
                <span className="text-xs text-neutral-500">
                  가입일 {account.joinedAt.slice(0, 10).replaceAll("-", ".")}
                </span>
              )}
            </div>
          )}
          {accountMessage && (
            <FieldMessage tone={accountMessage.tone}>{accountMessage.text}</FieldMessage>
          )}
        </div>

        <div className="mt-6 border-t border-neutral-100 pt-5">
          <p className="mb-3 text-sm text-neutral">
            본인인증 수단 선택 <span className="text-danger">*</span>
          </p>
          <div className="rounded-xl border border-neutral-200 p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <p className="flex items-center gap-2.5 text-sm text-neutral">
                <span
                  aria-hidden="true"
                  className="flex size-[18px] items-center justify-center rounded-full border-2 border-primary"
                >
                  <span className="size-2 rounded-full bg-primary" />
                </span>
                가입 이메일로 인증번호
              </p>
              <span className="rounded border border-neutral-200 bg-neutral-100 px-2 py-0.5 text-[10.5px] text-neutral-500">
                보조
              </span>
            </div>
            <p className="mt-2 pl-7 text-xs leading-5 break-keep text-neutral-500">
              등록된 이메일 계정으로 발송되는 6자리 일회용 보안 코드를 입력하여 검증합니다.
            </p>

            {!resetToken && (
              <button
                type="button"
                onClick={sendCode}
                disabled={pending || !account || resend.left > 0}
                className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-neutral-100 text-[13px] text-neutral-700 hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <AuthIcon name="send" size={15} />
                {resend.left > 0 ? (
                  `재발송 ${resend.left}초`
                ) : (
                  <span>
                    보안코드 <b className="mx-1">6</b> 자리 {codeSent ? "재발송" : "발송"}
                  </span>
                )}
              </button>
            )}

            {codeSent && !resetToken && (
              <div className="mt-2 flex gap-2">
                <div className="relative min-w-0 flex-1">
                  <input
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    aria-label="보안코드"
                    value={code}
                    maxLength={6}
                    onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="보안코드 6자리"
                    className={cn(inputClass, "pr-16 tracking-[0.2em]")}
                  />
                  {validity.left > 0 && (
                    <span className="absolute inset-y-0 right-4 flex items-center font-mono text-xs text-danger">
                      {formatSeconds(validity.left)}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={verifyCode}
                  disabled={pending || code.length !== 6}
                  className={cn(
                    sideButtonClass,
                    "border-primary bg-primary text-white hover:text-white"
                  )}
                >
                  인증 확인
                </button>
              </div>
            )}
            {codeMessage && <FieldMessage tone={codeMessage.tone}>{codeMessage.text}</FieldMessage>}
          </div>
        </div>

        <div className="mt-6 border-t border-neutral-100 pt-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <label
              htmlFor="reset-password"
              className="flex items-center gap-1.5 text-sm text-neutral"
            >
              <AuthIcon name="rotateLeft" size={15} className="text-neutral-500" />새 비밀번호 입력
            </label>
            <span className="text-[10.5px] font-semibold tracking-[0.08em] text-neutral-500">
              COMPLEXITY REQUIRED
            </span>
          </div>
          <PasswordInput
            id="reset-password"
            autoComplete="new-password"
            value={password}
            maxLength={20}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="새 비밀번호를 입력해주세요"
          />
          <PasswordStrength password={password} />
        </div>

        <div className="mt-7">
          <label htmlFor="reset-confirm" className="mb-3 block text-sm text-neutral">
            새 비밀번호 확인
          </label>
          <div className="relative">
            <input
              id="reset-confirm"
              type="password"
              autoComplete="new-password"
              value={confirm}
              maxLength={20}
              onChange={(event) => setConfirm(event.target.value)}
              placeholder="새 비밀번호를 한번 더 입력해주세요"
              className={cn(inputClass, "pr-24")}
            />
            {confirm && (
              <span
                className={cn(
                  "absolute top-1/2 right-2.5 flex -translate-y-1/2 items-center gap-1 rounded-md border px-2 py-1 text-[11px]",
                  matches
                    ? "border-tertiary bg-[#f0faf2] text-primary"
                    : "border-danger/30 bg-danger/5 text-danger"
                )}
              >
                {matches && <AuthIcon name="check" size={12} strokeWidth={2.6} />}
                {matches ? "일치함" : "불일치"}
              </span>
            )}
          </div>
        </div>

        <CheckBox
          checked
          disabled
          onChange={() => undefined}
          className="mt-6 text-[12.5px] leading-5 text-neutral-700"
        >
          비밀번호 변경 후 현재 기기를 제외한 다른 모든 기기(앱/웹 브라우저)에서 자동 로그아웃
          (권장)
        </CheckBox>

        <div className="mt-6 space-y-3">
          <FormAlert>{formError}</FormAlert>
          <button
            type="submit"
            disabled={pending}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-[15px] text-white hover:bg-primary-800 disabled:opacity-60"
          >
            비밀번호 재설정 완료하고 로그인
            <AuthIcon name="arrowRight" size={17} />
          </button>
        </div>

        <div className="mt-7 flex flex-col gap-2 text-xs text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
          <Link href={loginHref} className="flex min-h-9 items-center gap-1 hover:text-primary">
            <AuthIcon name="arrowLeft" size={14} />
            로그인 화면으로 돌아가기
          </Link>
          <p className="flex flex-wrap items-center gap-x-3">
            <span>
              아이디를 잊으셨나요?{" "}
              <Link
                href={authLinks.findId}
                className="text-neutral-700 underline underline-offset-2 hover:text-primary"
              >
                아이디 찾기
              </Link>
            </span>
            <span aria-hidden="true" className="h-3 w-px bg-neutral-200" />
            <span className="py-2">고객센터 1588-0000</span>
          </p>
        </div>
      </form>

      {/* 유의사항 */}
      <section className="rounded-[22px] border border-tertiary bg-[#f0faf2] px-5 py-6 sm:px-7">
        <h2 className="flex items-center gap-2 text-sm text-neutral sm:text-[15px]">
          <AuthIcon name="info" size={17} className="text-neutral" />
          비밀번호 재설정 시 유의사항
        </h2>
        <ul className="mt-3 space-y-1.5 pl-6 text-xs leading-5 break-keep text-neutral-700 sm:text-[12.5px]">
          {notices.map((notice) => (
            <li key={notice}>{notice}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
