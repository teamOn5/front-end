"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { getSession, signIn, signOut } from "next-auth/react";
import { useEffect, useState, type FormEvent } from "react";

import { LoginRequiredNotice } from "@/components/shared/feedback/LoginRequiredNotice";
import { NoticeDialog } from "@/components/shared/feedback/NoticeDialog";
import { Logo } from "@/components/shared/logo/Logo";
import { DEMO_LOGIN_ON, demoAccountFor } from "@/config/auth/demoLogin";
import { authLinks, homeForRole, safeCallbackUrl, signupHref } from "@/config/auth/links";
import { isServerTrouble } from "@/lib/api/apiErrors";
import { loginErrorMessage, unpackAuthError } from "@/lib/auth/authErrors";
import { canUseStudio } from "@/lib/auth/authRules";
import { cn } from "@/lib/cn";
import type { SignUpRole } from "@/service/auth/authPort";

import { AuthIcon } from "../AuthIcon";
import {
  CheckBox,
  FormAlert,
  inputClass,
  PasswordInput,
  primaryButtonClass,
} from "../form/authFormUi";
import { SocialLoginButtons } from "../form/SocialLoginButtons";

const SAVED_ID_KEY = "livepick:savedLoginId";
const KEEP_KEY = "livepick:keepLogin";
const SELLER_ONLY_MESSAGE =
  "판매자 회원 계정이 아니에요. 판매자 스튜디오는 판매자 회원만 이용할 수 있어요.";

const tabs: { role: SignUpRole; label: string; icon: "bag" | "video" }[] = [
  { role: "MEMBER", label: "일반 구매회원", icon: "bag" },
  { role: "SELLER", label: "판매자 회원", icon: "video" },
];

/**
 * 로그인 카드. 구매회원·판매자 탭은 같은 로그인 API 를 쓰고,
 * 탭은 회원가입 링크만 바꾼다. 로그인 뒤 이동은 서버가 준 role 로만 정한다.
 */
export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = safeCallbackUrl(searchParams.get("callbackUrl"));
  const resetDone = searchParams.get("reset") === "done";
  // 비회원이 회원 전용 화면에서 왔으면 "로그인이 필요합니다" 창을 띄운다
  const loginRequired = searchParams.get("required") === "1";
  // 일반 회원이 판매자 화면에 들어오려다 돌아온 경우
  const sellerDenied = searchParams.get("denied") === "1";

  const initialTab: SignUpRole = searchParams.get("type") === "seller" ? "SELLER" : "MEMBER";
  const [tab, setTab] = useState<SignUpRole>(initialTab);
  // 시연 모드면 탭에 맞는 계정을 처음부터 채워 둔다 (비밀번호는 가려진 채로)
  const [loginId, setLoginId] = useState(() => demoAccountFor(initialTab)?.loginId ?? "");
  const [password, setPassword] = useState(() => demoAccountFor(initialTab)?.password ?? "");
  const [keepLogin, setKeepLogin] = useState(false);
  const [saveId, setSaveId] = useState(false);
  const [error, setError] = useState(sellerDenied ? SELLER_ONLY_MESSAGE : "");
  // 서버 · 연결 문제는 입력란 아래가 아니라 오류 창으로 알린다
  const [serverError, setServerError] = useState("");
  const [pending, setPending] = useState(false);

  // 저장한 아이디 · 로그인 유지 체크를 브라우저에서 꺼낸다 (서버 렌더에는 없음)
  useEffect(() => {
    // 시연 중에는 브라우저에 아이디 · 로그인 유지 값을 남기지 않는다 (예전에 남은 값도 지운다)
    if (DEMO_LOGIN_ON) {
      window.localStorage.removeItem(SAVED_ID_KEY);
      window.localStorage.removeItem(KEEP_KEY);
      return;
    }
    const saved = window.localStorage.getItem(SAVED_ID_KEY);
    const keep = window.localStorage.getItem(KEEP_KEY) === "true";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장소는 마운트 뒤에만 읽을 수 있다
    if (saved) setLoginId(saved);
    setSaveId(Boolean(saved));
    setKeepLogin(keep);
  }, []);

  function selectTab(role: SignUpRole) {
    setTab(role);
    const demo = demoAccountFor(role);
    if (!demo) return;
    setLoginId(demo.loginId);
    setPassword(demo.password);
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    if (!loginId.trim() || !password) {
      setError("아이디와 비밀번호를 입력해 주세요.");
      return;
    }

    setPending(true);
    setError("");
    const result = await signIn("credentials", {
      redirect: false,
      loginId: loginId.trim(),
      password,
    });

    if (!result || result.error) {
      const { code, message } = unpackAuthError(result?.error);
      if (isServerTrouble(code)) setServerError(loginErrorMessage(code, message));
      else setError(loginErrorMessage(code, message));
      setPending(false);
      return;
    }

    if (!DEMO_LOGIN_ON) {
      if (saveId) window.localStorage.setItem(SAVED_ID_KEY, loginId.trim());
      else window.localStorage.removeItem(SAVED_ID_KEY);
      window.localStorage.setItem(KEEP_KEY, String(keepLogin));
    }

    const session = await getSession();
    const role = session?.role ?? "MEMBER";
    // 판매자 탭에서는 일반 회원 계정으로 로그인할 수 없다 (방금 만든 로그인도 지운다)
    if (tab === "SELLER" && !canUseStudio(role)) {
      await signOut({ redirect: false });
      setError(SELLER_ONLY_MESSAGE);
      setPending(false);
      router.refresh();
      return;
    }
    router.replace(callbackUrl ?? homeForRole(role));
    router.refresh();
  }

  return (
    <>
      {loginRequired && <LoginRequiredNotice callbackUrl={callbackUrl} />}
      <NoticeDialog
        open={Boolean(serverError)}
        onClose={() => setServerError("")}
        tone="error"
        title="로그인하지 못했어요"
        message={serverError}
      />
      <div className="overflow-hidden rounded-[24px] border border-neutral-200 border-t-[6px] border-t-primary bg-white shadow-[0_1px_3px_rgba(27,36,32,0.06)] sm:rounded-[28px]">
        <div className="px-5 pt-7 pb-8 sm:px-10 sm:pt-9 sm:pb-10">
          <div className="flex flex-col items-center text-center">
            <div className="[&_img]:!h-10">
              <Logo />
            </div>
            <p className="mt-3 text-sm text-neutral-500">
              라이브와 숏폼으로 만나는 새로운 쇼핑 경험
            </p>
          </div>

          {/* 구매회원 / 판매자 탭 */}
          <div
            role="tablist"
            aria-label="회원 종류"
            className="mt-7 grid grid-cols-2 gap-1 rounded-xl border border-tertiary bg-[#f0faf2] p-1.5"
          >
            {tabs.map((item) => {
              const active = tab === item.role;
              return (
                <button
                  key={item.role}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectTab(item.role)}
                  className={cn(
                    "flex h-10 items-center justify-center gap-2 rounded-lg text-[13px] font-medium transition sm:text-sm",
                    active
                      ? "bg-primary text-white shadow-sm"
                      : "text-neutral-700 hover:text-primary"
                  )}
                >
                  <AuthIcon name={item.icon} size={16} />
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* method="post": 화면 스크립트가 아직 안 붙었을 때(느린 연결 · 개발 서버 차단) 브라우저가 폼을 그냥 보내도 아이디·비밀번호가 주소창(?password=…)에 남지 않게 */}
          {/* autoComplete="off" + 흔하지 않은 name: 브라우저가 입력한 아이디를 자동완성 기록으로 남기지 않게 (구글 계정 동기화로 다른 PC 에 퍼지는 것도 막는다) */}
          <form
            method="post"
            onSubmit={handleSubmit}
            noValidate
            autoComplete="off"
            className="mt-7 space-y-4"
          >
            {resetDone && (
              <p
                role="status"
                className="rounded-xl border border-tertiary bg-[#f0faf2] px-4 py-3 text-[13px] text-primary"
              >
                비밀번호가 변경됐어요. 새 비밀번호로 로그인해 주세요.
              </p>
            )}
            <div>
              <label
                htmlFor="login-id"
                className="mb-1.5 block text-xs font-medium text-neutral-700"
              >
                아이디
              </label>
              <input
                id="login-id"
                name="lp-account"
                autoComplete="off"
                value={loginId}
                onChange={(event) => setLoginId(event.target.value)}
                placeholder="아이디 입력"
                className={inputClass}
              />
            </div>
            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-medium text-neutral-700"
              >
                비밀번호
              </label>
              <PasswordInput
                id="login-password"
                name="lp-secret"
                autoComplete="off"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="비밀번호 입력"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-neutral-700">
              <div className="flex items-center gap-4">
                <CheckBox checked={keepLogin} onChange={setKeepLogin}>
                  로그인 상태 유지
                </CheckBox>
                <CheckBox checked={saveId} onChange={setSaveId}>
                  아이디 저장
                </CheckBox>
              </div>
              <Link href={authLinks.findId} className="py-2 text-neutral-500 hover:text-primary">
                아이디 / 비밀번호 찾기
              </Link>
            </div>

            <FormAlert>{error}</FormAlert>

            <button type="submit" disabled={pending} className={primaryButtonClass}>
              {pending ? "로그인 중…" : "로그인 (Log In)"}
              {!pending && <AuthIcon name="arrowRight" size={17} />}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs text-neutral-400">
            <span className="h-px flex-1 bg-neutral-200" />
            또는 간편 로그인
            <span className="h-px flex-1 bg-neutral-200" />
          </div>
          <SocialLoginButtons />

          <div className="mt-7 border-t border-neutral-200 pt-6 text-center">
            <p className="text-xs text-neutral-500">아직 LivePick 회원이 아니신가요?</p>
            <Link
              href={signupHref(tab)}
              className="mt-2 inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-neutral hover:text-primary"
            >
              {tab === "SELLER" ? "판매자 회원가입 하러가기" : "회원가입 하러가기"}
              <AuthIcon name="externalLink" size={14} />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
