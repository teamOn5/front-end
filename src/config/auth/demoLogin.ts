import type { SignUpRole } from "@/service/auth/authPort";

/**
 * 시연용 로그인 자동 채우기.
 * .env.local 에 아래 값을 넣으면 로그인 화면을 열자마자 탭에 맞는 계정이 채워진다.
 *   NEXT_PUBLIC_DEMO_MEMBER_ID   구매회원 탭 아이디
 *   NEXT_PUBLIC_DEMO_SELLER_ID   판매자 탭 아이디
 *   NEXT_PUBLIC_DEMO_PASSWORD    두 계정 공통 비밀번호
 * 값을 지우고 개발 서버를 다시 켜면 원래 빈 로그인 화면으로 돌아간다. 운영에는 넣지 않는다.
 * 시연 중에는 아이디 저장 · 로그인 유지 값을 브라우저에 남기지 않는다.
 */
const memberId = process.env.NEXT_PUBLIC_DEMO_MEMBER_ID ?? "";
const sellerId = process.env.NEXT_PUBLIC_DEMO_SELLER_ID ?? "";
const password = process.env.NEXT_PUBLIC_DEMO_PASSWORD ?? "";

export const DEMO_LOGIN_ON = Boolean(password && (memberId || sellerId));

/** 탭에 맞는 시연 계정. 꺼져 있거나 그 탭 아이디가 없으면 null */
export function demoAccountFor(role: SignUpRole): { loginId: string; password: string } | null {
  if (!DEMO_LOGIN_ON) return null;
  const loginId = role === "SELLER" ? sellerId : memberId;
  return loginId ? { loginId, password } : null;
}
