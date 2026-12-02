"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LoginForm() {
  const router = useRouter();
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (!loginId.trim() || !password) {
      setMessage("아이디와 비밀번호를 입력해 주세요.");
      return;
    }
    setPending(true);
    const result = await signIn("credentials", {
      loginId: loginId.trim(),
      password,
      redirect: false,
    });
    setPending(false);
    if (!result || result.error) {
      setMessage("아이디 또는 비밀번호를 확인해 주세요.");
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mx-auto flex w-full max-w-[420px] flex-col gap-4 rounded-3xl bg-surface-subtle px-6 py-8"
    >
      <p className="font-display text-[11px] font-bold tracking-[0.08em] text-brand-primary">
        LIVEPICK
      </p>
      <h1 className="text-[28px] font-bold leading-[41px] text-ink">로그인</h1>
      <p className="text-[14px] leading-5 text-muted">
        구매자 계정으로 라이브와 쇼핑을 이어 갑니다.
      </p>
      <label className="flex flex-col gap-2 text-[13px] font-medium text-ink">
        아이디
        <input
          name="loginId"
          autoComplete="username"
          value={loginId}
          onChange={(event) => setLoginId(event.target.value)}
          className="h-11 rounded-full bg-surface px-4 text-[14px] font-normal outline-none"
        />
      </label>
      <label className="flex flex-col gap-2 text-[13px] font-medium text-ink">
        비밀번호
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="h-11 rounded-full bg-surface px-4 text-[14px] font-normal outline-none"
        />
      </label>
      {message ? <p className="text-[13px] text-brand-primary">{message}</p> : null}
      <button
        type="submit"
        disabled={pending}
        className="flex h-[52px] items-center justify-center rounded-full bg-brand-primary text-[14px] font-bold text-on-primary disabled:opacity-60"
      >
        {pending ? "확인 중" : "로그인"}
      </button>
    </form>
  );
}
