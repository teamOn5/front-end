import { Suspense } from "react";

import { LoginForm } from "@/components/shared/auth/login/LoginForm";

export const metadata = { title: "로그인 | LIVE PICK" };

/** /login — 구매회원·판매자 공용 로그인 (?type=seller 면 판매자 탭, ?callbackUrl= 돌아갈 곳) */
export default function LoginPage() {
  return (
    <div className="flex flex-1 items-start justify-center px-4 py-10 sm:py-16">
      <div className="w-full max-w-[480px]">
        <Suspense fallback={<div className="h-[640px] animate-pulse rounded-[28px] bg-white/70" />}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
