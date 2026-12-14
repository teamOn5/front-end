import { apiMode, authApiMode, shopApiMode } from "@/lib/apiMode";

/** 더미 모드 전용. 저장소에 공개된 값이라 진짜 데이터가 있는 곳에는 쓰면 안 된다. */
const MOCK_ONLY_SECRET = "livepick-mock-only-session-secret";

/**
 * 로그인 세션 쿠키를 서명하는 비밀.
 * NEXTAUTH_SECRET 이 있으면 그 값. 없으면 전부 더미 데이터일 때만 임시 값을 써서
 * env 설정이 없는 배포(Vercel)에서도 더미 계정 로그인이 되게 한다.
 * 진짜 API 를 하나라도 켜면 NEXTAUTH_SECRET 이 있어야 한다.
 */
export function sessionSecret(): string | undefined {
  if (process.env.NEXTAUTH_SECRET) return process.env.NEXTAUTH_SECRET;
  const mockOnly = [apiMode(), authApiMode(), shopApiMode()].every((mode) => mode === "mock");
  return mockOnly ? MOCK_ONLY_SECRET : undefined;
}
