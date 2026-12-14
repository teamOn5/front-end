"use client";

import Link from "next/link";
import { useState, useTransition } from "react";

import { requestFindIdCodeAction, verifyFindIdCodeAction } from "@/actions/auth/authActions";
import { authLinks } from "@/config/auth/links";
import { cn } from "@/lib/cn";
import type { SignUpRole } from "@/service/auth/authPort";
import type { FoundAccount } from "@/service/auth/recovery/recoveryPort";

import { AuthIcon } from "../AuthIcon";
import {
  FieldMessage,
  formatSeconds,
  inputClass,
  sideButtonClass,
  useCountdown,
} from "../form/authFormUi";

const accountTabs: { role: SignUpRole; label: string; icon: "user" | "building" }[] = [
  { role: "MEMBER", label: "일반 구매회원", icon: "user" },
  { role: "SELLER", label: "판매자 / 스튜디오 계정", icon: "building" },
];

const roleLabel = {
  MEMBER: "일반회원 (구매)",
  SELLER: "판매자 (스튜디오)",
  MANAGER: "관리자",
} as const;
const providerLabel = { KAKAO: "카카오 간편연동", GOOGLE: "구글 간편연동" } as const;

/** ISO 시각(UTC) → 한국 날짜 2024.03.15 */
function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.replaceAll("-", ".");
  const parts = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const pick = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${pick("year")}.${pick("month")}.${pick("day")}`;
}

/**
 * 아이디 찾기 (STEP 01 이메일 인증 → STEP 02 조회 결과).
 * auth-service: POST /api/v1/auth/find-id/email-code → POST /api/v1/auth/find-id
 */
export function FindIdView({ initialRole }: { initialRole: SignUpRole }) {
  const [accountType, setAccountType] = useState<SignUpRole>(initialRole);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: "error" | "hint"; text: string } | null>(null);
  const [found, setFound] = useState<FoundAccount[] | null>(null);
  const [sending, startSending] = useTransition();
  const [verifying, startVerifying] = useTransition();
  const resend = useCountdown();
  const validity = useCountdown();

  function sendCode() {
    startSending(async () => {
      const result = await requestFindIdCodeAction(email);
      if (!result.ok) {
        setMessage({ tone: "error", text: result.message });
        return;
      }
      setSentTo(email.trim());
      setCode("");
      resend.start(result.data.resendAfterSeconds);
      validity.start(result.data.expiresInSeconds);
      setMessage({ tone: "hint", text: "인증번호 6자리를 메일로 보냈어요." });
    });
  }

  function verify() {
    if (!sentTo) return;
    startVerifying(async () => {
      const result = await verifyFindIdCodeAction(sentTo, code);
      if (!result.ok) {
        setMessage({ tone: "error", text: result.message });
        return;
      }
      validity.stop();
      setMessage(null);
      setFound(result.data);
    });
  }

  const loginHref = accountType === "SELLER" ? authLinks.sellerLogin : authLinks.login;

  return (
    <div className="rounded-[24px] border border-neutral-200 bg-white px-5 py-9 shadow-[0_1px_3px_rgba(27,36,32,0.05)] sm:rounded-[28px] sm:px-10 sm:py-10">
      <div className="flex flex-col items-center text-center">
        <span className="flex size-12 items-center justify-center rounded-xl bg-primary text-white">
          <AuthIcon name="refresh" size={22} />
        </span>
        <h1 className="mt-5 text-xl font-bold tracking-[-0.02em] text-neutral sm:text-2xl">
          아이디 찾기/ 비밀번호 재설정
        </h1>
        <p className="mt-3 max-w-[460px] text-[13px] leading-6 break-keep text-neutral-500">
          가입 시 등록한 본인인증 수단 또는 이메일을 통해 간편하게 계정을 확인하고 안전하게
          재설정하실 수 있습니다.
        </p>
      </div>

      {/* 계정 종류 */}
      <div
        role="tablist"
        aria-label="계정 종류"
        className="mt-8 grid grid-cols-2 gap-1 rounded-xl bg-neutral-100 p-1.5"
      >
        {accountTabs.map((tab) => {
          const active = tab.role === accountType;
          return (
            <button
              key={tab.role}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setAccountType(tab.role)}
              className={cn(
                "flex h-10 min-w-0 items-center justify-center gap-1.5 rounded-lg px-1 text-[12.5px] transition sm:text-[13px]",
                active
                  ? "bg-white font-semibold text-neutral shadow-sm"
                  : "text-neutral-500 hover:text-primary"
              )}
            >
              <AuthIcon name={tab.icon} size={16} className="shrink-0" />
              <span className="truncate">{tab.label}</span>
              {active && (
                <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-neutral" />
              )}
            </button>
          );
        })}
      </div>

      {/* 아이디 찾기 / 비밀번호 재설정 */}
      <nav
        aria-label="찾기 종류"
        className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-[#eef1f4] p-1.5"
      >
        <span
          aria-current="page"
          className="flex h-10 items-center justify-center gap-1.5 rounded-lg bg-white text-[13px] font-semibold text-neutral shadow-sm"
        >
          <AuthIcon name="userSearch" size={16} />
          아이디 찾기
        </span>
        <Link
          href={
            accountType === "SELLER"
              ? `${authLinks.findPassword}?type=seller`
              : authLinks.findPassword
          }
          className="flex h-10 items-center justify-center gap-1.5 rounded-lg text-[13px] text-neutral-500 hover:text-primary"
        >
          <AuthIcon name="key" size={16} />
          비밀번호 재설정
        </Link>
      </nav>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-neutral">본인확인 인증 방식 선택</h2>
        <span className="text-xs font-bold tracking-[0.06em] text-neutral">
          STEP 0{found ? 2 : 1}/02
        </span>
      </div>

      {/* 인증 수단 카드 */}
      <div className="mt-3 rounded-xl border border-tertiary bg-[#f6fcf7] p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-full border-2 border-primary"
            >
              <span className="size-2 rounded-full bg-primary" />
            </span>
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-neutral">
                등록된 이메일 인증
                <span className="rounded border border-neutral-200 bg-white px-1.5 py-0.5 text-[10.5px] font-normal text-neutral-700">
                  보조 수단
                </span>
              </p>
              <p className="mt-1.5 text-xs leading-5 break-keep text-neutral-500">
                회원가입 시 등록한 이메일 주소로 발송된 6자리 일회용 보안 코드로 인증합니다.
              </p>
            </div>
          </div>
          <AuthIcon name="mail" size={20} className="shrink-0 text-neutral-500" />
        </div>

        {!found && (
          <div className="mt-4 space-y-2 sm:pl-[30px]">
            <div className="flex gap-2">
              <input
                type="email"
                autoComplete="email"
                aria-label="가입 이메일"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setSentTo(null);
                }}
                placeholder="가입 이메일 주소 입력"
                className={inputClass}
              />
              <button
                type="button"
                onClick={sendCode}
                disabled={sending || resend.left > 0 || !email.trim()}
                className={sideButtonClass}
              >
                {sending
                  ? "발송 중…"
                  : resend.left > 0
                    ? `재발송 ${resend.left}초`
                    : sentTo
                      ? "재발송"
                      : "코드 발송"}
              </button>
            </div>
            {sentTo && (
              <div className="flex gap-2">
                <div className="relative min-w-0 flex-1">
                  <input
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    aria-label="인증번호"
                    value={code}
                    maxLength={6}
                    onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="인증번호 6자리"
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
                  onClick={verify}
                  disabled={verifying || code.length !== 6}
                  className={cn(
                    sideButtonClass,
                    "border-primary bg-primary text-white hover:text-white"
                  )}
                >
                  {verifying ? "확인 중…" : "아이디 찾기"}
                </button>
              </div>
            )}
            {message && <FieldMessage tone={message.tone}>{message.text}</FieldMessage>}
          </div>
        )}
      </div>

      {/* 조회 결과 */}
      {found && (
        <div className="mt-3 rounded-2xl border border-neutral-200 bg-[#f8faf9] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 border-b border-neutral-200 pb-4">
            <p className="flex items-center gap-2 text-[13px] font-semibold text-neutral">
              <AuthIcon name="checkCircle" size={17} className="text-primary" />
              조회 결과
            </p>
            <span className="rounded-full border border-neutral-300 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-neutral">
              {found.length}건 일치
            </span>
          </div>

          <ul className="mt-4 space-y-3">
            {found.map((account) => (
              <li
                key={account.maskedLoginId}
                className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-neutral-500">일치하는 계정 아이디</span>
                  {account.linkedProvider && (
                    <span className="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10.5px] text-amber-800">
                      {providerLabel[account.linkedProvider]}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-lg font-bold break-all text-neutral sm:text-xl">
                  {account.maskedLoginId}
                </p>
                <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-neutral-100 pt-3 text-xs text-neutral-500">
                  <span>
                    가입일자:{" "}
                    <b className="ml-1 font-medium text-neutral">{formatDate(account.joinedAt)}</b>
                  </span>
                  {account.role && (
                    <span>
                      회원등급:{" "}
                      <b className="ml-1 font-medium text-neutral">{roleLabel[account.role]}</b>
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            <Link
              href={loginHref}
              className="flex h-11 items-center justify-center gap-2 rounded-xl bg-primary text-[13px] font-semibold text-white hover:bg-primary-800"
            >
              <AuthIcon name="login" size={16} />이 아이디로 로그인하기
            </Link>
            <Link
              href={authLinks.findPassword}
              className="flex h-11 items-center justify-center rounded-xl bg-[#e3e8e5] text-[13px] font-semibold text-neutral hover:bg-[#d7ddd9]"
            >
              비밀번호 재설정
            </Link>
          </div>
        </div>
      )}

      <div className="mt-8 text-center">
        <p className="text-xs text-neutral-500">
          아이디/비밀번호가 기억나지 않거나 인증에 어려움이 있으신가요?
        </p>
        <Link
          href={loginHref}
          className="mt-2 inline-flex min-h-9 items-center gap-2 text-[13px] font-semibold text-neutral hover:text-primary"
        >
          <AuthIcon name="arrowLeft" size={16} />
          로그인 화면으로 돌아가기
        </Link>
      </div>
    </div>
  );
}
