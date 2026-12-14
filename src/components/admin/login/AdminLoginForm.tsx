"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { getSession, signIn, signOut } from "next-auth/react";
import { useState, type FormEvent } from "react";

import {
  adminCardClass,
  adminInputClass,
  adminPrimaryButtonClass,
} from "@/components/admin/common/adminUi";
import { Logo } from "@/components/shared/logo/Logo";
import { authLinks } from "@/config/auth/links";
import { loginErrorMessage, unpackAuthError } from "@/lib/auth/authErrors";
import { isAdminRole } from "@/lib/auth/authRules";
import { cn } from "@/lib/cn";

const NOT_ADMIN = "관리자 계정이 아니에요. 관리자 계정으로 로그인해 주세요.";

/** 로그인 뒤에는 관리자 화면 안으로만 돌아간다 */
function backTo(value: string | null) {
  return value?.startsWith("/admin") && !value.startsWith(authLinks.adminLogin)
    ? value
    : authLinks.admin;
}

/** 로그인 API 는 회원과 같고(POST /api/v1/auth/login), 서버가 준 role 이 MANAGER 일 때만 들인다 */
export function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(searchParams.get("denied") === "1" ? NOT_ADMIN : "");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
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
      setError(loginErrorMessage(code, message));
      setPending(false);
      return;
    }
    const session = await getSession();
    if (!isAdminRole(session?.role)) {
      await signOut({ redirect: false });
      setError(NOT_ADMIN);
      setPending(false);
      return;
    }
    router.replace(backTo(searchParams.get("callbackUrl")));
    router.refresh();
  }

  return (
    <div className={cn(adminCardClass, "px-6 py-8 sm:px-8")}>
      <div className="flex flex-col items-center gap-3 text-center">
        <Logo />
        <h1 className="text-lg font-semibold text-neutral">관리자 로그인</h1>
      </div>
      {/* method="post": 화면 스크립트가 붙기 전에 보내도 비밀번호가 주소창에 남지 않게 */}
      <form method="post" onSubmit={submit} noValidate className="mt-6 flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-xs font-medium text-neutral-700">
          아이디
          <input
            name="loginId"
            autoComplete="username"
            value={loginId}
            onChange={(event) => setLoginId(event.target.value)}
            className={adminInputClass}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-xs font-medium text-neutral-700">
          비밀번호
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={adminInputClass}
          />
        </label>
        {error && (
          <p role="alert" className="text-xs text-danger">
            {error}
          </p>
        )}
        <button type="submit" disabled={pending} className={adminPrimaryButtonClass}>
          {pending ? "로그인 중…" : "로그인"}
        </button>
      </form>
    </div>
  );
}
