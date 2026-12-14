import { MOCK_USER_ACCOUNT_UUID } from "@/service/profile/profileData";

/**
 * 가짜 모드에서 예시 데이터(장바구니·주문·배송지·쿠폰·알림·문의·구독 등)를 채워 줄 계정인지.
 * MOCK_LOGIN 용 가짜 회원만 예시가 들어 있고, 실제로 가입·로그인한 회원은 빈 상태로 시작해서
 * 직접 담고 · 주문하고 · 등록한 것만 쌓인다.
 */
export function hasMockSamples(accountUuid: string) {
  return accountUuid === MOCK_USER_ACCOUNT_UUID;
}
