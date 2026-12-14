/**
 * 가짜 데이터(mock)와 진짜 API(api) 중 무엇을 쓸지.
 * .env 의 API_MODE 로 정한다 ("api" 또는 "mock").
 * 비어 있으면 api. 설정 파일 없이 받아서 켜도 누구에게나 같은 DB 데이터가 보이게 한다.
 * (로그인까지 하려면 NEXTAUTH_SECRET 이 있어야 한다)
 */
export type ApiMode = "mock" | "api";

export function apiMode(): ApiMode {
  const configured = process.env.API_MODE?.trim();
  return configured === "mock" ? "mock" : "api";
}

/**
 * 회원(로그인 · 가입 · 계정 찾기 · 내 프로필 · 비밀번호) 쪽만 따로 고르는 값.
 * AUTH_API_MODE=api 면 다른 화면이 가짜 데이터여도 회원 쪽은 진짜 백엔드(게이트웨이)로 보낸다.
 */
export function authApiMode(): ApiMode {
  return process.env.AUTH_API_MODE === "api" ? "api" : apiMode();
}

/**
 * 쇼핑몰(shop-service) 쪽만 따로 고르는 값.
 * SHOP_API_MODE=api 면 다른 화면이 가짜 데이터여도 쇼핑몰 조회 · 구독 · 스튜디오 쇼핑몰 관리는
 * 진짜 백엔드(게이트웨이)로 보낸다.
 */
export function shopApiMode(): ApiMode {
  return process.env.SHOP_API_MODE === "api" ? "api" : apiMode();
}
