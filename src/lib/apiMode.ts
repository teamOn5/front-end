/**
 * 가짜 데이터(mock)와 진짜 API(api) 중 무엇을 쓸지.
 * .env 의 API_MODE 로 정한다. 비어 있으면 mock.
 */
export type ApiMode = "mock" | "api";

export function apiMode(): ApiMode {
  return process.env.API_MODE === "api" ? "api" : "mock";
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
