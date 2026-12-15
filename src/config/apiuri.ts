export const PRODUCTION_GATEWAY_ORIGIN =
  "http://app-alb-1347922990.ap-northeast-2.elb.amazonaws.com";

/**
 * 로그인 · 가입도 게이트웨이로 간다. AUTH_SERVICE_URL 은 회원 쪽만 다른 게이트웨이로 보낼 때 넣고,
 * 비우면 다른 화면과 같은 주소(GATEWAY_ORIGIN → 운영 ALB)를 쓴다.
 */
export function authServiceUrl() {
  const configured = process.env.AUTH_SERVICE_URL?.trim();
  return configured ? configured.replace(/\/$/, "") : gatewayOrigin();
}

/**
 * search-service 주소. 평소에는 게이트웨이(GATEWAY_ORIGIN)로 간다.
 * SEARCH_SERVICE_URL 은 게이트웨이를 거치지 않고 검색 서버를 직접 부를 때만 넣는다 (로컬 확인용).
 */
export function searchServiceUrl() {
  const configured = process.env.SEARCH_SERVICE_URL?.trim();
  return configured ? configured.replace(/\/$/, "") : gatewayOrigin();
}

/** 영상 서버가 HTTPS 로 바뀌기 전 주소. 저장된 예전 라이브와 옛 환경변수에 남아 있을 수 있다 */
const LEGACY_HLS_ORIGIN = "http://15.164.172.146:8088";
/** 영상 서버(nginx-rtmp). 인증서가 도메인 것이라 IP 로는 부를 수 없다 */
const DEFAULT_HLS_ORIGIN = "https://stream.livepick.site:8088";

/**
 * 영상 서버 주소. 화면에는 /hls/… 를 주고 next.config 의 rewrite 가 이 주소로 넘긴다.
 */
export function hlsOrigin() {
  const configured = process.env.HLS_ORIGIN?.trim().replace(/\/$/, "");
  return !configured || configured === LEGACY_HLS_ORIGIN ? DEFAULT_HLS_ORIGIN : configured;
}

/**
 * 영상 서버의 HLS 주소 → 우리 사이트 주소(/hls/…). 다른 주소는 그대로 둔다.
 * 서버가 주는 주소는 설정에 따라 http·https, IP·도메인이 섞여 올 수 있어 호스트로 알아본다.
 */
export function sameOriginHls(url: string | null) {
  const hosts = [hlsOrigin(), LEGACY_HLS_ORIGIN, DEFAULT_HLS_ORIGIN].map(
    (origin) => new URL(origin).host
  );
  const parsed = url && URL.canParse(url) ? new URL(url) : null;
  return parsed && hosts.includes(parsed.host) && parsed.pathname.startsWith("/hls/")
    ? parsed.pathname
    : url;
}

/** OBS 송출 포트. stream.livepick.site:1935 는 AWS NLB 가 TLS 를 풀어 영상 서버(nginx-rtmp)로 넘긴다 */
const INGEST_PORT = "1935";

/**
 * OBS 에 넣을 송출 주소. 우리 영상 서버면 항상 rtmps://stream.livepick.site:1935/<앱> 로 보여 준다.
 * - 라이브의 송출 주소는 만들 때 DB 에 저장돼서, 예전 라이브는 IP · rtmp:// 주소로 올 수 있다.
 * - 도메인의 1935 는 TLS(rtmps)만 받고, IP 로는 인증서 확인이 안 되어 rtmps 로 붙을 수 없다.
 * 다른 서버 주소는 그대로 둔다.
 */
export function obsIngestUrl(url: string) {
  const match = /^rtmps?:\/\/([^/:]+)(?::\d+)?(\/.*)?$/i.exec(url.trim());
  const streamHosts = [new URL(LEGACY_HLS_ORIGIN).hostname, new URL(DEFAULT_HLS_ORIGIN).hostname];
  if (!match || !streamHosts.includes(match[1].toLowerCase())) return url;
  return `rtmps://${new URL(DEFAULT_HLS_ORIGIN).hostname}:${INGEST_PORT}${match[2] ?? "/live"}`;
}

export function gatewayOrigin() {
  const configured = process.env.GATEWAY_ORIGIN?.trim();
  return (configured || PRODUCTION_GATEWAY_ORIGIN).replace(/\/$/, "");
}
