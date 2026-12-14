import type { User } from "next-auth";
import type { JWT } from "next-auth/jwt";

import { toAccountRole } from "@/lib/auth/authRules";
import { authService } from "@/service/auth";
import type { TokenData } from "@/service/auth/authPort";

/** 서버가 만료 시간을 안 주면 access 기본 만료(10분)로 본다 */
export const DEFAULT_ACCESS_MS = 10 * 60 * 1000;
/** refresh 만료(2일)와 맞춘다 */
export const SESSION_MAX_AGE_SECONDS = 2 * 24 * 60 * 60;
/** 같은 refresh 토큰으로 온 요청에 같은 결과를 돌려주는 시간 */
const REUSE_MS = 60_000;

export function fromTokenData(data: TokenData): User {
  return {
    id: data.accountUuid,
    accountUuid: data.accountUuid,
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
    accessExpiresAt: Date.now() + (data.accessExpiresInSeconds * 1000 || DEFAULT_ACCESS_MS),
    // 로그인 뒤 화면 분기는 서버 응답의 role 로만 한다 (없으면 MEMBER)
    role: toAccountRole(data.role),
  };
}

type Refreshed = ReturnType<ReturnType<typeof authService>["refresh"]>;

const shared = globalThis as typeof globalThis & { livepickRefresh?: Map<string, Refreshed> };
const inFlight = (shared.livepickRefresh ??= new Map<string, Refreshed>());

/**
 * refresh 토큰은 한 번만 쓸 수 있고, 두 번 쓰면 auth-service 가 세션 전체를 끊는다.
 * 동시에 들어온 요청은 한 번의 갱신 결과를 같이 쓴다.
 */
function refreshOnce(refreshToken: string): Refreshed {
  let request = inFlight.get(refreshToken);
  if (!request) {
    request = authService().refresh(refreshToken);
    inFlight.set(refreshToken, request);
    setTimeout(() => inFlight.delete(refreshToken), REUSE_MS).unref?.();
  }
  return request;
}

/** access 가 끝나 가면 refresh 로 새 토큰을 받는다. refresh 는 한 번 쓰면 새로 나온다. */
export async function refreshAccessToken(token: JWT): Promise<JWT> {
  if (!token.refreshToken) return { ...token, accessToken: "", error: "RefreshTokenError" };
  const response = await refreshOnce(token.refreshToken);
  if (response.data?.accessToken) {
    const next = fromTokenData(response.data);
    return {
      ...token,
      accessToken: next.accessToken,
      refreshToken: next.refreshToken,
      accessExpiresAt: next.accessExpiresAt,
      role: next.role,
      error: undefined,
    };
  }
  // 연결 실패 · 서버 오류는 로그아웃시키지 않고 다음 요청에서 다시 시도한다
  if (response.status === 0 || response.status >= 500) {
    inFlight.delete(token.refreshToken);
    return token;
  }
  return { ...token, accessToken: "", refreshToken: undefined, error: "RefreshTokenError" };
}
