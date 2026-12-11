import { Suspense } from "react";

import { AdminLoginForm } from "@/components/admin/login/AdminLoginForm";

export const metadata = { title: "관리자 로그인 | LIVE PICK ADMIN" };

/** 관리자 전용 로그인. (admin) 영역 밖에 둬야 AdminOnly 에 막히지 않는다 */
export default function AdminLoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-page px-4 py-10">
      <div className="w-full max-w-[400px]">
        <Suspense fallback={<div className="h-[380px] animate-pulse rounded-2xl bg-white/70" />}>
          <AdminLoginForm />
        </Suspense>
      </div>
    </main>
  );
}
