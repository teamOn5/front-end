"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { getSession, signIn } from "next-auth/react";
import { useEffect, useRef, useState } from "react";

import { authLinks, homeForRole } from "@/config/auth/links";
import { unpackAuthError } from "@/lib/auth/authErrors";

const RETRY_MESSAGE = "간편 로그인에 실패했어요. 다시 시도해 주세요.";

/** 제공자에서 돌아온 인가 코드로 로그인한다 */
export function SocialCallback({ provider }: { provider: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const [failure, setFailure] = useState("");
  // 인가 코드는 한 번만 쓸 수 있다
  const started = useRef(false);
  const code = params.get("code");
  const state = params.get("state");

  useEffect(() => {
    if (!code || !state || started.current) return;
    started.current = true;
    void (async () => {
      const result = await signIn("social", { redirect: false, provider, code, state });
      if (!result || result.error) {
        setFailure(unpackAuthError(result?.error).message || RETRY_MESSAGE);
        return;
      }
      const session = await getSession();
      router.replace(homeForRole(session?.role ?? "MEMBER"));
      router.refresh();
    })();
  }, [code, state, provider, router]);

  const message = !code || !state ? "간편 로그인을 취소했거나 인증 정보가 없어요." : failure;

  return (
    <div
      role="status"
      className="rounded-[24px] border border-neutral-200 bg-white px-6 py-12 text-center"
    >
      <p className="text-sm text-neutral-700">{message || "로그인하는 중이에요..."}</p>
      {message && (
        <Link href={authLinks.login} className="mt-5 inline-block text-sm font-bold text-primary">
          로그인 화면으로
        </Link>
      )}
    </div>
  );
}
