import { Suspense } from "react";

import { FindIdView } from "@/components/shared/auth/find/FindIdView";

export const metadata = { title: "아이디 찾기 | LIVE PICK" };

type Props = { searchParams: Promise<{ type?: string }> };

/** /find-id — 아이디 찾기 (?type=seller 면 판매자 계정 탭) */
export default function FindIdPage({ searchParams }: Props) {
  return (
    <div className="mx-auto w-full max-w-[620px] px-4 py-10 sm:py-12">
      <Suspense fallback={<div className="h-[720px] animate-pulse rounded-[28px] bg-white/70" />}>
        <FindIdContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function FindIdContent({ searchParams }: Props) {
  const { type } = await searchParams;
  return <FindIdView initialRole={type === "seller" ? "SELLER" : "MEMBER"} />;
}
