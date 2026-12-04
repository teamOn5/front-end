import { getServerSession, type Session } from "next-auth";
import { unstable_rethrow } from "next/navigation";

import { authOptions } from "@/lib/authOptions";

/**
 * 서버에서 로그인 세션 읽기.
 * 설정 문제(예: 배포 환경에 NEXTAUTH_SECRET 없음)로 실패해도 화면 전체가 죽지 않게
 * 로그를 남기고 "로그인 전"으로 처리한다. Next.js 내부 신호는 다시 던진다.
 */
export async function readSession(): Promise<Session | null> {
  try {
    return await getServerSession(authOptions);
  } catch (error) {
    unstable_rethrow(error);
    console.error("[session] 세션을 읽지 못해 로그인 전으로 처리합니다.", error);
    return null;
  }
}
