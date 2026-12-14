"use client";

import { useState, useTransition } from "react";

import {
  requestSignUpEmailCodeAction,
  verifySignUpEmailCodeAction,
} from "@/actions/auth/authActions";
import { cn } from "@/lib/cn";

import {
  FieldLabel,
  FieldMessage,
  formatSeconds,
  inputClass,
  sideButtonClass,
  useCountdown,
} from "../form/authFormUi";

/**
 * 이메일 + 가입 이메일 인증 (auth-service #10: 가입 전 이메일 인증 필수)
 * 1) POST /signup/email-code  → 6자리 코드 메일 발송 (재요청 대기 resendAfterSeconds)
 * 2) POST /signup/email-code/verify → verificationToken
 * 인증 뒤 이메일을 바꾸면 토큰을 버린다 (같은 주소로 받은 토큰이어야 가입된다).
 */
export function EmailVerifyField({
  email,
  onEmailChange,
  verifiedToken,
  onVerified,
  error,
}: {
  email: string;
  onEmailChange: (email: string) => void;
  verifiedToken: string | null;
  onVerified: (token: string | null) => void;
  error?: string;
}) {
  const [code, setCode] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [message, setMessage] = useState<{
    tone: "error" | "success" | "hint";
    text: string;
  } | null>(null);
  const [sending, startSending] = useTransition();
  const [verifying, startVerifying] = useTransition();
  const resend = useCountdown();
  const validity = useCountdown();

  const verified = Boolean(verifiedToken);

  function changeEmail(value: string) {
    onEmailChange(value);
    if (verified || sentTo) {
      onVerified(null);
      setSentTo(null);
      setCode("");
      setMessage(null);
      validity.stop();
    }
  }

  function sendCode() {
    startSending(async () => {
      const result = await requestSignUpEmailCodeAction(email);
      if (!result.ok) {
        setMessage({ tone: "error", text: result.message });
        return;
      }
      setSentTo(email.trim());
      setCode("");
      resend.start(result.data.resendAfterSeconds);
      validity.start(result.data.expiresInSeconds);
      setMessage({
        tone: "hint",
        text: "인증번호 6자리를 메일로 보냈어요. 메일함(스팸함 포함)을 확인해 주세요.",
      });
    });
  }

  function verifyCode() {
    if (!sentTo) return;
    startVerifying(async () => {
      const result = await verifySignUpEmailCodeAction(sentTo, code);
      if (!result.ok) {
        setMessage({ tone: "error", text: result.message });
        return;
      }
      onVerified(result.data.verificationToken);
      validity.stop();
      setMessage({ tone: "success", text: "이메일 인증이 완료됐어요." });
    });
  }

  const describedBy = "signup-email-message";

  return (
    <div>
      <FieldLabel
        htmlFor="signup-email"
        required
        aside={
          <span className="text-[10px] font-semibold tracking-[0.06em] text-neutral-400">
            RFC 5322 STANDARD
          </span>
        }
      >
        이메일
      </FieldLabel>
      <div className="flex gap-2">
        <input
          id="signup-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => changeEmail(event.target.value)}
          placeholder="example@livepick.com"
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={cn(inputClass, verified && "border-secondary bg-[#f0faf2]")}
        />
        <button
          type="button"
          onClick={sendCode}
          disabled={sending || verified || resend.left > 0 || !email.trim()}
          className={sideButtonClass}
        >
          {verified
            ? "인증 완료"
            : sending
              ? "발송 중…"
              : resend.left > 0
                ? `재발송 ${resend.left}초`
                : sentTo
                  ? "재발송"
                  : "이메일 인증"}
        </button>
      </div>

      {sentTo && !verified && (
        <div className="mt-2 flex gap-2">
          <div className="relative min-w-0 flex-1">
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="인증번호 6자리"
              aria-label="이메일 인증번호"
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
            disabled={verifying || code.length !== 6}
            className={cn(sideButtonClass, "border-primary bg-primary text-white hover:text-white")}
          >
            {verifying ? "확인 중…" : "인증 확인"}
          </button>
        </div>
      )}

      <div id={describedBy}>
        {error ? (
          <FieldMessage tone="error">{error}</FieldMessage>
        ) : message ? (
          <FieldMessage tone={message.tone}>{message.text}</FieldMessage>
        ) : (
          <FieldMessage>
            로그인 알림 및 주문 배송/결제 알림 전자우편 수신에 사용됩니다.
          </FieldMessage>
        )}
      </div>
    </div>
  );
}
