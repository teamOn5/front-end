import { MOCK_SELLER_ACCOUNT_UUID, MOCK_USER_ACCOUNT_UUID } from "@/service/profile/profileData";

import type { AccountRole } from "./authPort";

/** 가짜 모드(API_MODE=mock) 로그인 계정. 비밀번호는 모두 MOCK_PASSWORD */
export const MOCK_PASSWORD = "password123!";

/** 가짜 모드 이메일 인증번호 (메일을 보내지 않는다) */
export const MOCK_EMAIL_CODE = "123456";

export type MockAccount = {
  accountUuid: string;
  loginId: string;
  email: string;
  displayName: string;
  role: AccountRole;
};

export const mockAccounts: MockAccount[] = [
  {
    accountUuid: MOCK_USER_ACCOUNT_UUID,
    loginId: "buyer01",
    email: "buyer01@livepick.com",
    displayName: "홍길동",
    role: "MEMBER",
  },
  {
    accountUuid: MOCK_SELLER_ACCOUNT_UUID,
    loginId: "seller01",
    email: "seller01@livepick.com",
    displayName: "김셀러",
    role: "SELLER",
  },
];
