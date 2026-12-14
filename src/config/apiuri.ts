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

export function gatewayOrigin() {
  const configured = process.env.GATEWAY_ORIGIN?.trim();
  return (configured || PRODUCTION_GATEWAY_ORIGIN).replace(/\/$/, "");
}
