import { Suspense } from "react";

import { PasswordResetView } from "@/components/shared/auth/find/PasswordResetView";

export const metadata = { title: "비밀번호 재설정 | LIVE PICK" };

type Props = { searchParams: Promise<{ type?: string }> };

/** /find-password — 비밀번호 재설정 */
export default function FindPasswordPage({ searchParams }: Props) {
  return (
    <div className="mx-auto w-full max-w-[624px] px-4 py-10 sm:py-10">
      <Suspense fallback={<div className="h-[900px] animate-pulse rounded-[22px] bg-white/70" />}>
        <PasswordResetContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function PasswordResetContent({ searchParams }: Props) {
  const { type } = await searchParams;
  return <PasswordResetView initialRole={type === "seller" ? "SELLER" : "MEMBER"} />;
}
