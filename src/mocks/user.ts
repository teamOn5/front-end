import type { MyProfile } from "@/service/profile/profilePort";

/** 가짜 계정 (로그인 없이 화면을 볼 때 쓴다) */
export const MOCK_USER_ACCOUNT_UUID = "mock-account-uuid";
export const MOCK_SELLER_ACCOUNT_UUID = "mock-seller-uuid";

/** 헤더 이름 칩에 보이는 가짜 사용자 (디자인 예시 그대로) */
export const mockMyProfile: MyProfile = {
  accountUuid: MOCK_USER_ACCOUNT_UUID,
  name: "이은호",
};

/** 판매자 화면 가짜 사용자 (판매자 디자인 예시 그대로) */
export const mockSellerProfile: MyProfile = {
  accountUuid: MOCK_SELLER_ACCOUNT_UUID,
  name: "김민서",
};
