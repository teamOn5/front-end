import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";

import { hlsOrigin } from "@/config/apiuri";
import { sessionSecret } from "@/lib/auth/sessionSecret";
import { fetchSellerPreflight } from "@/service/live/seller/sellerLiveApi";

/**
 * (임시) 방송 전 미리보기 HLS 중계. 로컬과 배포 환경 모두에서 쓴다.
 * 미리보기 주소(/preview/hls/…)는 영상 서버가 X-User-Id 로 쇼핑몰 관리자를 확인하는데
 * 게이트웨이에 이 경로가 아직 없어 브라우저가 바로 열면 401 이다.
 * 게이트웨이의 송출 점검(LIVE-10)으로 권한을 먼저 확인한 뒤, 로그인한 본인 ID 로 받아 온다.
 * 게이트웨이에 /preview/hls 라우트가 생기면 이 파일을 지우고 그쪽으로 연결한다.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ shopUuid: string; liveId: string; file: string }> }
) {
  const secret = sessionSecret();
  if (!secret) return new Response(null, { status: 404 });

  const { shopUuid, liveId, file } = await context.params;
  // 이 라이브의 재생 목록(.m3u8)과 조각(.ts)만
  if (
    !/^[0-9a-f-]{36}$/i.test(liveId) ||
    !file.startsWith(liveId) ||
    !/^[0-9a-f_-]+\.(m3u8|ts)$/i.test(file)
  )
    return new Response(null, { status: 404 });

  // 여기서는 토큰을 갱신하지 않는다 (갱신은 proxy.ts 가 화면 요청에서 한다)
  const token = await getToken({
    req: request,
    secret,
    // proxy.ts 와 같은 기준이어야 배포(https)에서 세션 쿠키를 찾는다
    secureCookie: process.env.NEXTAUTH_URL?.startsWith("https://") ?? Boolean(process.env.VERCEL),
  });
  if (!token?.accessToken || !token.accountUuid) return new Response(null, { status: 401 });

  const preflight = await fetchSellerPreflight(
    { shopUuid, accessToken: token.accessToken },
    liveId
  );
  if (!preflight.data?.previewPlaybackUrl)
    return new Response(null, { status: preflight.status === 403 ? 403 : 404 });

  // 서버가 주는 주소는 예전 http 주소일 수 있어, 파일 이름만 쓰고 지금 영상 서버에서 받는다
  const upstream = await fetch(`${hlsOrigin()}/preview/hls/${file}`, {
    headers: { "X-User-Id": token.accountUuid },
    cache: "no-store",
    // 조각 하나가 몇 MB 라 본문을 다 받을 때까지의 시간을 넉넉히 둔다
    signal: AbortSignal.timeout(30_000),
  }).catch(() => null);
  if (!upstream) return new Response(null, { status: 502 });

  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "application/octet-stream",
      "Cache-Control": "no-store",
    },
  });
}
