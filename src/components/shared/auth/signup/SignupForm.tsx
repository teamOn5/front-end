"use client";

import Link from "next/link";
import { getSession, signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent, type ReactNode } from "react";

import { checkLoginIdAction } from "@/actions/auth/authActions";
import { afterSignupHref, authLinks } from "@/config/auth/links";
import { requiredTermsFor } from "@/config/auth/terms";
import { NoticeDialog } from "@/components/shared/feedback/NoticeDialog";
import { isServerTrouble } from "@/lib/api/apiErrors";
import { signUpErrorFor, unpackAuthError } from "@/lib/auth/authErrors";
import {
  AUTH_LIMITS,
  emailProblem,
  formatPhone,
  loginIdProblem,
  nicknameProblem,
  passwordProblem,
  passwordStrength,
  phoneProblem,
  STRENGTH_LABELS,
} from "@/lib/auth/authRules";
import { cn } from "@/lib/cn";
import type { SignUpRole } from "@/service/auth/authPort";

import { AuthIcon } from "../AuthIcon";
import {
  FieldLabel,
  FieldMessage,
  FormAlert,
  inputClass,
  PasswordInput,
  sideButtonClass,
} from "../form/authFormUi";
import { SocialLoginButtons } from "../form/SocialLoginButtons";
import { avatarTone, randomNickname } from "@/lib/user/randomProfile";

import { AccountTypeCards } from "./AccountTypeCards";
import { EmailVerifyField } from "./EmailVerifyField";
import { SignupCompleteModal, type SignupCompleteInfo } from "./SignupCompleteModal";
import { initialTerms, TermsAgreement, type TermsState } from "./TermsAgreement";

type Field =
  | "loginId"
  | "email"
  | "password"
  | "passwordConfirm"
  | "displayName"
  | "nickname"
  | "contact"
  | "terms";

type Errors = Partial<Record<Field, string>>;

const FIELD_ORDER: Field[] = [
  "loginId",
  "email",
  "password",
  "passwordConfirm",
  "displayName",
  "nickname",
  "contact",
  "terms",
];

function SectionTitle({
  index,
  title,
  english,
  aside,
}: {
  index: string;
  title: string;
  english: string;
  aside?: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-sm text-neutral sm:text-[15px]">
        <b className="font-bold">{index}.</b> {title}{" "}
        <span className="text-[11px] font-semibold tracking-[0.06em] text-neutral-500 sm:text-xs">
          ({english})
        </span>
      </h2>
      {aside}
    </div>
  );
}

/**
 * 회원가입 폼. 구매자(/signup) · 셀러(/seller/signup) 공용.
 * 같은 API(POST /api/v1/auth/signup)를 부르고 role 만 화면 경로로 고정해 보낸다.
 * 가입 성공 → 바로 로그인 세션 → 완료 모달 (서버가 준 role 기준 버튼)
 */
export function SignupForm({ role }: { role: SignUpRole }) {
  const router = useRouter();
  const terms = requiredTermsFor(role);

  const [loginId, setLoginId] = useState("");
  const [email, setEmail] = useState("");
  const [emailToken, setEmailToken] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [nickname, setNickname] = useState("");
  const [contact, setContact] = useState("");
  const [termsState, setTermsState] = useState<TermsState>(initialTerms);

  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  // 서버 · 연결 문제는 오류 창으로 알린다
  const [serverError, setServerError] = useState("");
  const [idCheck, setIdCheck] = useState<{
    id: string;
    tone: "success" | "error" | "hint";
    text: string;
  } | null>(null);
  const [phoneNotice, setPhoneNotice] = useState("");
  const [checkingId, startCheckingId] = useTransition();
  const [pending, setPending] = useState(false);
  const [complete, setComplete] = useState<SignupCompleteInfo | null>(null);

  function clearError(field: Field) {
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function checkLoginId() {
    const value = loginId.trim();
    startCheckingId(async () => {
      const result = await checkLoginIdAction(value);
      if (!result.ok) {
        setIdCheck({ id: value, tone: "error", text: result.message });
        return;
      }
      const { available } = result.data;
      setIdCheck({
        id: value,
        tone: available === false ? "error" : available ? "success" : "hint",
        text:
          available === false
            ? "이미 가입된 아이디예요."
            : available
              ? "사용할 수 있는 아이디예요."
              : "형식이 올바른 아이디예요. 중복 여부는 가입 완료 시 확인돼요.",
      });
    });
  }

  function validate(): Errors {
    const next: Errors = {};
    next.loginId = loginIdProblem(loginId.trim()) ?? undefined;
    if (!next.loginId && idCheck?.id === loginId.trim() && idCheck.tone === "error")
      next.loginId = idCheck.text;
    next.email =
      emailProblem(email.trim()) ?? (emailToken ? undefined : "이메일 인증을 완료해 주세요.");
    next.password = passwordProblem(password) ?? undefined;
    if (!passwordConfirm) next.passwordConfirm = "비밀번호를 한 번 더 입력해 주세요.";
    else if (passwordConfirm !== password) next.passwordConfirm = "비밀번호가 일치하지 않아요.";
    if (!displayName.trim()) next.displayName = "이름을 입력해 주세요.";
    next.nickname = nicknameProblem(nickname.trim()) ?? undefined;
    next.contact = phoneProblem(contact) ?? undefined;
    if (!terms.every((term) => termsState.agreed[term.id]))
      next.terms = "필수 약관에 모두 동의해 주세요.";
    return next;
  }

  function focusFirst(found: Errors) {
    const first = FIELD_ORDER.find((field) => found[field]);
    if (!first) return;
    const target = document.getElementById(`signup-${first}`);
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
    if (target instanceof HTMLInputElement) target.focus({ preventScroll: true });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setFormError("");
    const found = validate();
    setErrors(found);
    if (Object.values(found).some(Boolean)) {
      focusFirst(found);
      return;
    }

    setPending(true);
    const result = await signIn("signup", {
      redirect: false,
      role,
      loginId: loginId.trim(),
      password,
      email: email.trim(),
      nickname: nickname.trim(),
      displayName: displayName.trim(),
      contact,
      emailVerificationToken: emailToken ?? "",
    });

    if (!result || result.error) {
      const { code, message, field } = unpackAuthError(result?.error);
      const mapped = signUpErrorFor(code, message, field);
      if (isServerTrouble(code)) setServerError(mapped.message);
      else if (mapped.field === "form") setFormError(mapped.message);
      else {
        const fieldErrors = { [mapped.field]: mapped.message } as Errors;
        setErrors(fieldErrors);
        focusFirst(fieldErrors);
        // 인증 토큰이 만료/소모되었으면 다시 인증하게 한다
        if (mapped.field === "email") setEmailToken(null);
      }
      setPending(false);
      return;
    }

    const session = await getSession();
    setPending(false);
    setComplete({
      displayName: displayName.trim(),
      email: email.trim(),
      role: session?.role ?? "MEMBER",
      joinedAt: new Date(),
    });
  }

  const confirmBadge = !passwordConfirm
    ? { text: "미입력", className: "border-neutral-200 bg-neutral-100 text-neutral-500" }
    : passwordConfirm === password
      ? { text: "일치함", className: "border-tertiary bg-[#f0faf2] text-primary" }
      : { text: "불일치", className: "border-danger/30 bg-danger/5 text-danger" };
  const strength = passwordStrength(password);

  return (
    <>
      {/* method="post": 화면 스크립트가 아직 안 붙었을 때(느린 연결 · 개발 서버 차단) 브라우저가 폼을 그냥 보내도 아이디·비밀번호가 주소창(?password=…)에 남지 않게 */}
      <form
        method="post"
        onSubmit={handleSubmit}
        noValidate
        className="rounded-[24px] border border-neutral-200 bg-white px-5 py-8 shadow-[0_1px_3px_rgba(27,36,32,0.05)] sm:rounded-[28px] sm:px-10 sm:py-11"
      >
        {/* 01 */}
        <section>
          <SectionTitle index="01" title="회원 유형 선택" english="SELECT ACCOUNT CLASS" />
          <AccountTypeCards role={role} />
          {role === "SELLER" && (
            <p className="mt-3 flex items-start gap-2 rounded-xl border border-tertiary bg-[#f0faf2] px-4 py-3 text-[12.5px] leading-5 break-keep text-neutral-700">
              <AuthIcon name="info" size={16} className="mt-0.5 shrink-0 text-primary" />
              판매자 계정을 먼저 만들고, 가입 후 입점 신청(사업자 정보·증빙 서류)에서 쇼핑몰을
              개설해요. 심사 승인 전에는 판매 기능을 쓸 수 없어요.
            </p>
          )}
        </section>

        {/* 02 */}
        <section className="mt-10">
          <SectionTitle
            index="02"
            title="간편 소셜 연동 가입"
            english="FAST SOCIAL SIGN UP"
            aside={
              <span className="rounded-full border border-tertiary bg-[#f0faf2] px-2.5 py-0.5 text-[11px] text-primary">
                권장: 3초 완료
              </span>
            }
          />
          <SocialLoginButtons variant="signup" signUpAs={role} />
          <div className="mt-5 flex items-center gap-3 text-[10.5px] font-semibold tracking-[0.08em] text-neutral-500 sm:text-[11px]">
            <span className="h-px flex-1 bg-neutral-200" />
            OR REGISTER VIA EMAIL DETAILS
            <span className="h-px flex-1 bg-neutral-200" />
          </div>
        </section>

        {/* 03 */}
        <section className="mt-8 space-y-5">
          <SectionTitle
            index="03"
            title="필수 회원 기본 정보 입력"
            english="PRIMARY ACCOUNT SCHEMA"
          />

          <div>
            <FieldLabel htmlFor="signup-loginId" required>
              아이디
            </FieldLabel>
            <div className="flex gap-2">
              <input
                id="signup-loginId"
                autoComplete="username"
                value={loginId}
                maxLength={50}
                onChange={(event) => {
                  setLoginId(event.target.value);
                  setIdCheck(null);
                  clearError("loginId");
                }}
                placeholder="영문, 숫자, . _ - 4~50자"
                aria-invalid={Boolean(errors.loginId)}
                className={inputClass}
              />
              <button
                type="button"
                onClick={checkLoginId}
                disabled={checkingId || !loginId.trim()}
                className={sideButtonClass}
              >
                {checkingId ? "확인 중…" : "중복 확인"}
              </button>
            </div>
            {errors.loginId ? (
              <FieldMessage tone="error">{errors.loginId}</FieldMessage>
            ) : idCheck ? (
              <FieldMessage tone={idCheck.tone}>{idCheck.text}</FieldMessage>
            ) : (
              <FieldMessage>로그인 아이디로 사용됩니다.</FieldMessage>
            )}
          </div>

          <EmailVerifyField
            email={email}
            onEmailChange={(value) => {
              setEmail(value);
              clearError("email");
            }}
            verifiedToken={emailToken}
            onVerified={(token) => {
              setEmailToken(token);
              if (token) clearError("email");
            }}
            error={errors.email}
          />

          <div>
            <FieldLabel htmlFor="signup-password" required>
              비밀번호
            </FieldLabel>
            <PasswordInput
              id="signup-password"
              autoComplete="new-password"
              value={password}
              maxLength={AUTH_LIMITS.passwordMaxBytes}
              onChange={(event) => {
                setPassword(event.target.value);
                clearError("password");
              }}
              placeholder="대소문자·숫자·특수문자 중 3종류 이상, 8자 이상"
              aria-invalid={Boolean(errors.password)}
            />
            {errors.password ? (
              <FieldMessage tone="error">{errors.password}</FieldMessage>
            ) : (
              <p className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-neutral-500">
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-2 shrink-0 rounded-full",
                    !password
                      ? "bg-accent"
                      : strength >= 4
                        ? "bg-accent"
                        : strength >= 2
                          ? "bg-amber-400"
                          : "bg-danger"
                  )}
                />
                {password
                  ? `보안 강도: ${STRENGTH_LABELS[strength]}`
                  : "보안 강도: 8자 이상, 대소문자/숫자/특수기호 3종 이상 조합"}
              </p>
            )}
          </div>

          <div>
            <FieldLabel
              htmlFor="signup-passwordConfirm"
              required
              aside={
                <span
                  className={cn("rounded border px-2 py-0.5 text-[10.5px]", confirmBadge.className)}
                >
                  {confirmBadge.text}
                </span>
              }
            >
              비밀번호 확인
            </FieldLabel>
            <input
              id="signup-passwordConfirm"
              type="password"
              autoComplete="new-password"
              value={passwordConfirm}
              maxLength={AUTH_LIMITS.passwordMaxBytes}
              onChange={(event) => {
                setPasswordConfirm(event.target.value);
                clearError("passwordConfirm");
              }}
              placeholder="비밀번호 재입력"
              aria-invalid={Boolean(errors.passwordConfirm)}
              className={inputClass}
            />
            <FieldMessage tone={errors.passwordConfirm ? "error" : "hint"}>
              {errors.passwordConfirm ?? "비밀번호 확인을 위해 다시 한 번 입력해 주세요."}
            </FieldMessage>
          </div>

          <div>
            <FieldLabel htmlFor="signup-displayName" required>
              이름 (실명)
            </FieldLabel>
            <input
              id="signup-displayName"
              autoComplete="name"
              value={displayName}
              maxLength={AUTH_LIMITS.displayNameMax}
              onChange={(event) => {
                setDisplayName(event.target.value);
                clearError("displayName");
              }}
              placeholder="홍길동"
              aria-invalid={Boolean(errors.displayName)}
              className={inputClass}
            />
            <FieldMessage tone={errors.displayName ? "error" : "hint"}>
              {errors.displayName ?? "본인인증 및 배송지 정보의 수령인 기준이 됩니다."}
            </FieldMessage>
          </div>

          <div>
            <FieldLabel htmlFor="signup-nickname" required>
              닉네임
            </FieldLabel>
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={`grid size-11 shrink-0 place-items-center rounded-full text-base font-bold ${avatarTone(nickname)}`}
              >
                {nickname.slice(0, 1) || "?"}
              </span>
              <input
                id="signup-nickname"
                autoComplete="nickname"
                value={nickname}
                maxLength={AUTH_LIMITS.nicknameMax}
                onChange={(event) => {
                  setNickname(event.target.value);
                  clearError("nickname");
                }}
                placeholder={role === "SELLER" ? "셀러01" : "라이브러버"}
                aria-invalid={Boolean(errors.nickname)}
                className={inputClass}
              />
              <button
                type="button"
                onClick={() => {
                  setNickname(randomNickname());
                  clearError("nickname");
                }}
                className="shrink-0 rounded-lg border border-secondary px-3 py-2.5 text-xs font-semibold text-primary hover:bg-surface"
              >
                랜덤 생성
              </button>
            </div>
            <FieldMessage tone={errors.nickname ? "error" : "hint"}>
              {errors.nickname ?? "한글·영문·숫자·_ 2~20자. 라이브 채팅과 리뷰에 표시돼요."}
            </FieldMessage>
          </div>

          <div>
            <FieldLabel htmlFor="signup-contact" required>
              휴대폰 번호 &amp; 본인인증
            </FieldLabel>
            <div className="flex gap-2">
              <input
                id="signup-contact"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                value={contact}
                onChange={(event) => {
                  setContact(formatPhone(event.target.value));
                  clearError("contact");
                }}
                placeholder="010-0000-0000 ('-' 제외 가능)"
                aria-invalid={Boolean(errors.contact)}
                className={inputClass}
              />
              <button
                type="button"
                onClick={() =>
                  setPhoneNotice("휴대폰 본인인증은 준비 중이에요. 번호만 입력해 주세요.")
                }
                className={cn(
                  sideButtonClass,
                  "border-primary bg-primary text-white hover:text-white"
                )}
              >
                본인인증
              </button>
            </div>
            <FieldMessage tone={errors.contact ? "error" : "hint"}>
              {errors.contact ??
                (phoneNotice ||
                  "부정 가입 방지 및 라이브 경매/한정판 래플 참여 자격 확인을 위해 휴대폰 인증이 필요합니다.")}
            </FieldMessage>
          </div>
        </section>

        {/* 04 */}
        <section className="mt-10" id="signup-terms">
          <SectionTitle index="04" title="약관 동의" english="TERMS & AGREEMENTS" />
          <TermsAgreement
            terms={terms}
            value={termsState}
            onChange={(next) => {
              setTermsState(next);
              clearError("terms");
            }}
            error={errors.terms}
          />
        </section>

        <div className="mt-10 space-y-3">
          <FormAlert>{formError}</FormAlert>
          <button
            type="submit"
            disabled={pending}
            className="flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-primary text-base font-medium text-white transition hover:bg-primary-800 disabled:opacity-60 sm:h-14 sm:text-[17px]"
          >
            {pending ? "가입 처리 중…" : "동의하고 회원가입 완료"}
            {!pending && <span aria-hidden="true">→</span>}
          </button>
        </div>

        <p className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-neutral-500">
          이미 LivePick 계정이 있으신가요?
          <Link
            href={role === "SELLER" ? authLinks.sellerLogin : authLinks.login}
            className="min-h-9 py-2 text-neutral-700 underline underline-offset-4 hover:text-primary"
          >
            로그인하기 →
          </Link>
        </p>
      </form>

      <NoticeDialog
        open={Boolean(serverError)}
        onClose={() => setServerError("")}
        tone="error"
        title="회원가입을 완료하지 못했어요"
        message={serverError}
      />
      {complete && (
        <SignupCompleteModal
          info={complete}
          onClose={() => {
            router.replace(afterSignupHref(complete.role));
            router.refresh();
          }}
        />
      )}
    </>
  );
}
