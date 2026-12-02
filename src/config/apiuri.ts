export const PRODUCTION_GATEWAY_ORIGIN =
  "http://app-alb-1347922990.ap-northeast-2.elb.amazonaws.com";

/** 로컬 게이트웨이. auth-service 포트가 아니라 게이트웨이 8080이다. */
export const DEFAULT_AUTH_SERVICE_URL = "http://localhost:8080";

export function authServiceUrl() {
  const configured = process.env.AUTH_SERVICE_URL?.trim();
  return (configured || DEFAULT_AUTH_SERVICE_URL).replace(/\/$/, "");
}

export function gatewayOrigin() {
  const configured = process.env.GATEWAY_ORIGIN?.trim();
  return (configured || PRODUCTION_GATEWAY_ORIGIN).replace(/\/$/, "");
}
