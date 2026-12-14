import { encode, getToken } from "next-auth/jwt";
import { NextResponse, type NextRequest } from "next/server";

import { gatewayOrigin } from "@/config/apiuri";
import { sessionSecret } from "@/lib/auth/sessionSecret";
import { isAuthMedia } from "@/lib/media/authMedia";
import { refreshAccessToken, SESSION_MAX_AGE_SECONDS } from "@/lib/auth/sessionTokens";

/** 화면을 그리는 중에는 갱신하지 않도록 authOptions 의 여유(30초)보다 일찍 갱신한다 */
const REFRESH_MARGIN_MS = 60_000;
/** next-auth 가 쿠키를 나눠 담는 크기 */
const CHUNK_SIZE = 3933;

/**
 * 미디어 주소를 서버에서 대신 불러 S3 주소로 넘긴다. 로그인 여부와 상관없이 모든 미디어 요청이 여기를 지난다.
 * <img> 요청에는 토큰이 없어서, 로그인한 사람은 여기서 토큰을 붙인다.
 * next.config 의 rewrite 는 쓰지 않는다: rewrite 가 붙이는 IPv6 X-Forwarded-For(::1)를 백엔드가 400 으로 거절한다.
 */
async function mediaRedirect(path: string, accessToken?: string) {
  const load = (token?: string) =>
    fetch(`${gatewayOrigin()}${path}`, {
      headers: token ? { authorization: `Bearer ${token}` } : undefined,
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    }).catch(() => null);
  let found = await load(accessToken);
  // 만료된 토큰 때문에 거절되면 비회원으로 한 번 더 부른다
  if (accessToken && found?.status === 401) found = await load();
  const location = found?.headers.get("location");
  if (location) return NextResponse.redirect(location, 302);
  return new NextResponse(null, { status: found?.status ?? 502 });
}

/**
 * 토큰 갱신 결과를 세션 쿠키에 저장한다.
 * 서버 컴포넌트 · 서버 액션의 getServerSession 은 쿠키를 저장하지 못해서, 거기서 갱신하면
 * 새 refresh 토큰이 사라지고 다음 갱신이 "재사용"으로 거절돼 로그아웃된다.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const media = request.method === "GET" && isAuthMedia(pathname);
  const pass = (accessToken?: string) =>
    media ? mediaRedirect(pathname, accessToken) : NextResponse.next();

  const secret = sessionSecret();
  if (!secret) return pass();

  const secure = process.env.NEXTAUTH_URL?.startsWith("https://") ?? Boolean(process.env.VERCEL);
  const name = secure ? "__Secure-next-auth.session-token" : "next-auth.session-token";
  const token = await getToken({ req: request, secret, secureCookie: secure });
  if (!token?.accessToken || !token.accessExpiresAt) return pass();
  if (Date.now() < token.accessExpiresAt - REFRESH_MARGIN_MS) return pass(token.accessToken);

  const next = await refreshAccessToken(token);
  if (next === token) return pass(token.accessToken);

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
  const response = media
    ? await mediaRedirect(pathname, next.accessToken as string)
    : NextResponse.next({ request: { headers: request.headers } });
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
