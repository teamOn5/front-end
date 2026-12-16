import type { SignUpRole } from "@/service/auth/authPort";

/**
 * 시연용 로그인 자동 채우기.
 * 로그인 화면을 열자마자 탭(구매회원 · 판매자)에 맞는 계정이 채워진다. 비밀번호는 가려진 채로.
 * 어느 PC 에서 받아도 똑같이 되도록 .env 가 아니라 코드에 둔다.
 * 시연이 끝나면 DEMO_LOGIN_ON 을 false 로 바꾸면 원래 빈 로그인 화면으로 돌아간다.
 * 시연 중에는 아이디 저장 · 로그인 유지 값을 브라우저에 남기지 않는다.
 */
export const DEMO_LOGIN_ON = true;

const DEMO_PASSWORD = "password1234!";
const DEMO_ACCOUNTS: Record<SignUpRole, string> = {
  MEMBER: "user040108",
  SELLER: "user000061",
};

/** 탭에 맞는 시연 계정. 꺼져 있으면 null */
export function demoAccountFor(role: SignUpRole): { loginId: string; password: string } | null {
  if (!DEMO_LOGIN_ON) return null;
  return { loginId: DEMO_ACCOUNTS[role], password: DEMO_PASSWORD };
}
