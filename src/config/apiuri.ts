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

/**
 * 영상 서버(nginx-rtmp) 주소. http 만 열려 있어서 https 사이트에서는 브라우저가 직접 못 부른다.
 * 화면에는 /hls/… 를 주고 next.config 의 rewrite 가 이 주소로 넘긴다.
 */
export function hlsOrigin() {
  const configured = process.env.HLS_ORIGIN?.trim();
  return (configured || "http://15.164.172.146:8088").replace(/\/$/, "");
}

/** 영상 서버의 HLS 주소 → 우리 사이트 주소(/hls/…). 다른 주소는 그대로 둔다 */
export function sameOriginHls(url: string | null) {
  const prefix = `${hlsOrigin()}/hls/`;
  return url?.startsWith(prefix) ? `/hls/${url.slice(prefix.length)}` : url;
}

export function gatewayOrigin() {
  const configured = process.env.GATEWAY_ORIGIN?.trim();
  return (configured || PRODUCTION_GATEWAY_ORIGIN).replace(/\/$/, "");
}
