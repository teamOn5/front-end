import { encode, getToken } from "next-auth/jwt";
import { NextResponse, type NextRequest } from "next/server";

import { sessionSecret } from "@/lib/auth/sessionSecret";
import { refreshAccessToken, SESSION_MAX_AGE_SECONDS } from "@/lib/auth/sessionTokens";

/** 화면을 그리는 중에는 갱신하지 않도록 authOptions 의 여유(30초)보다 일찍 갱신한다 */
const REFRESH_MARGIN_MS = 60_000;
/** next-auth 가 쿠키를 나눠 담는 크기 */
const CHUNK_SIZE = 3933;

/**
 * 토큰 갱신 결과를 세션 쿠키에 저장한다.
 * 서버 컴포넌트 · 서버 액션의 getServerSession 은 쿠키를 저장하지 못해서, 거기서 갱신하면
 * 새 refresh 토큰이 사라지고 다음 갱신이 "재사용"으로 거절돼 로그아웃된다.
 */
export async function proxy(request: NextRequest) {
  const secret = sessionSecret();
  if (!secret) return NextResponse.next();

  const secure = process.env.NEXTAUTH_URL?.startsWith("https://") ?? Boolean(process.env.VERCEL);
  const name = secure ? "__Secure-next-auth.session-token" : "next-auth.session-token";
  const token = await getToken({ req: request, secret, secureCookie: secure });
  if (!token?.accessToken || !token.accessExpiresAt) return NextResponse.next();
  if (Date.now() < token.accessExpiresAt - REFRESH_MARGIN_MS) return NextResponse.next();

  const next = await refreshAccessToken(token);
  if (next === token) return NextResponse.next();

  const value = await encode({ token: next, secret, maxAge: SESSION_MAX_AGE_SECONDS });
  const chunks =
    value.length <= CHUNK_SIZE
      ? [{ name, value }]
      : Array.from({ length: Math.ceil(value.length / CHUNK_SIZE) }, (_, index) => ({
          name: `${name}.${index}`,
          value: value.slice(index * CHUNK_SIZE, (index + 1) * CHUNK_SIZE),
        }));
  const stale = request.cookies
    .getAll()
    .map((cookie) => cookie.name)
    .filter(
      (cookie) =>
        (cookie === name || cookie.startsWith(`${name}.`)) &&
        !chunks.some((chunk) => chunk.name === cookie)
    );

  // 이번 요청을 그리는 쪽도 새 토큰을 읽도록 요청 쿠키를 먼저 바꾼다
  stale.forEach((cookie) => request.cookies.delete(cookie));
  chunks.forEach((chunk) => request.cookies.set(chunk.name, chunk.value));
  const response = NextResponse.next({ request: { headers: request.headers } });
  const options = { httpOnly: true, sameSite: "lax", path: "/", secure } as const;
  chunks.forEach((chunk) =>
    response.cookies.set(chunk.name, chunk.value, { ...options, maxAge: SESSION_MAX_AGE_SECONDS })
  );
  stale.forEach((cookie) => response.cookies.set(cookie, "", { ...options, maxAge: 0 }));
  return response;
}

export const config = {
  // next-auth 자신의 경로(/api/auth)와 정적 파일은 건드리지 않는다
  matcher: ["/((?!api/auth|_next/static|_next/image|.*\\.[a-zA-Z0-9]+$).*)"],
};
