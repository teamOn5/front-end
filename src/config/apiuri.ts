export const PRODUCTION_GATEWAY_ORIGIN =
  "http://app-alb-1347922990.ap-northeast-2.elb.amazonaws.com";

/**
 * 로그인 · 가입도 게이트웨이로 간다.
 * AUTH_SERVICE_URL 은 회원 쪽만 다른 게이트웨이로 보낼 때 넣고,
 * 비우면 다른 화면과 같은 주소(GATEWAY_ORIGIN → 운영 ALB)를 쓴다.
 */
export function authServiceUrl() {
  const configured = process.env.AUTH_SERVICE_URL?.trim();
  return configured ? configured.replace(/\/$/, "") : gatewayOrigin();
}

/**
 * search-service 주소.
 * 평소에는 게이트웨이(GATEWAY_ORIGIN)로 간다.
 * SEARCH_SERVICE_URL 은 게이트웨이를 거치지 않고 검색 서버를 직접 부를 때만 넣는다 (로컬 확인용).
 */
export function searchServiceUrl() {
  const configured = process.env.SEARCH_SERVICE_URL?.trim();
  return configured ? configured.replace(/\/$/, "") : gatewayOrigin();
}

/** 영상 서버가 HTTPS로 바뀌기 전 주소 */
const LEGACY_HLS_ORIGIN = "http://15.164.172.146:8088";

/** 영상 서버(nginx-rtmp). 인증서가 도메인 것이라 IP로는 부를 수 없다 */
const DEFAULT_HLS_ORIGIN = "https://stream.livepick.site:8088";

/**
 * 영상 서버 주소.
 * 화면에는 /hls/… 를 주고 next.config의 rewrite가 이 주소로 넘긴다.
 */
export function hlsOrigin() {
  const configured = process.env.HLS_ORIGIN?.trim().replace(/\/$/, "");

  return !configured || configured === LEGACY_HLS_ORIGIN
    ? DEFAULT_HLS_ORIGIN
    : configured;
}

/** URL 파싱을 안전하게 처리한다. */
function parseUrl(value: string | null | undefined): URL | null {
  if (!value) return null;

  try {
    return new URL(value);
  } catch {
    return null;
  }
}

/**
 * 영상 서버의 HLS 주소 → 우리 사이트 주소(/hls/…).
 * 다른 주소는 그대로 둔다.
 */
export function sameOriginHls(url: string | null) {
  const hosts = [
    hlsOrigin(),
    LEGACY_HLS_ORIGIN,
    DEFAULT_HLS_ORIGIN,
  ]
    .map((origin) => parseUrl(origin)?.host)
    .filter((host): host is string => Boolean(host));

  const parsed = parseUrl(url);

  return parsed && hosts.includes(parsed.host) && parsed.pathname.startsWith("/hls/")
    ? parsed.pathname
    : url;
}

/** OBS 송출 포트 */
const INGEST_PORT = "1935";

/**
 * OBS에 넣을 송출 주소.
 * 우리 영상 서버면 항상 rtmps://stream.livepick.site:1935/<앱> 로 보여 준다.
 * 다른 서버 주소는 그대로 둔다.
 */
export function obsIngestUrl(url: string) {
  const match = /^rtmps?:\/\/([^/:]+)(?::\d+)?(\/.*)?$/i.exec(url.trim());

  const streamHosts = [
    parseUrl(LEGACY_HLS_ORIGIN)?.hostname,
    parseUrl(DEFAULT_HLS_ORIGIN)?.hostname,
  ].filter((host): host is string => Boolean(host));

  if (!match || !streamHosts.includes(match[1].toLowerCase())) {
    return url;
  }

  const streamHost = parseUrl(DEFAULT_HLS_ORIGIN)?.hostname;

  if (!streamHost) return url;

  return `rtmps://${streamHost}:${INGEST_PORT}${match[2] ?? "/live"}`;
}
