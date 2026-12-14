import { notFound } from "next/navigation";
import { Suspense } from "react";

import { SocialCallback } from "@/components/shared/auth/login/SocialCallback";
import { isOAuthProvider } from "@/lib/auth/oauth";

/** 간편 로그인 돌아오는 주소 (/login/oauth/{google|kakao}) */
export default function SocialLoginCallbackPage({
  params,
}: {
  params: Promise<{ provider: string }>;
}) {
  return (
    <Suspense>
      <Callback params={params} />
    </Suspense>
  );
}

async function Callback({ params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  if (!isOAuthProvider(provider)) notFound();
  return <SocialCallback provider={provider} />;
}
