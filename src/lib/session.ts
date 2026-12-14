import { getServerSession, type Session } from "next-auth";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";

import { authOptions } from "@/lib/authOptions";

/**
 * 서버에서 로그인 세션 읽기.
 * - connection(): 세션은 요청마다 다르다. next-auth 가 안에서 랜덤 값(CSRF 토큰)을 만들기 때문에
 *   미리 그리기(prerender) 전에 "요청 시점에 그린다"고 Next.js 에 알려야 한다.
 * - 설정 문제(예: 배포 환경에 NEXTAUTH_SECRET 없음)로 실패해도 화면 전체가 죽지 않게
 *   로그를 남기고 "로그인 전"으로 처리한다. Next.js 내부 신호는 다시 던진다.
 */
export async function readSession(): Promise<Session | null> {
  await connection();
  try {
    const session = await getServerSession(authOptions);
    // refresh 토큰까지 만료 · 폐기됐으면 로그인 전으로 본다 (다시 로그인해야 한다)
    if (session?.error === "RefreshTokenError" || (session && !session.accessToken)) return null;
    return session;
  } catch (error) {
    unstable_rethrow(error);
    console.error("[session] 세션을 읽지 못해 로그인 전으로 처리합니다.", error);
    return null;
  }
}
