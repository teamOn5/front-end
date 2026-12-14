import { readSession } from "@/lib/session";
import { MOCK_USER_ACCOUNT_UUID } from "@/service/profile/profileData";

/** 스토어(쇼핑몰) 화면을 보는 로그인 사용자. 비회원이면 null */
export type ShopViewer = {
  accountUuid: string;
  /** 게이트웨이로 보내는 토큰. 가짜 로그인(MOCK_LOGIN)이면 null */
  accessToken: string | null;
};

/**
 * 스토어 화면의 로그인 사용자 (헤더와 같은 기준)
 * - 로그인 세션이 있으면 그 계정
 * - MOCK_LOGIN=true 면 가짜 사용자
 * - 그 밖에는 비회원(null) → 구독·쿠폰 받기 불가
 */
export async function readShopViewer(): Promise<ShopViewer | null> {
  const session = await readSession();
  if (session?.accountUuid) {
    return { accountUuid: session.accountUuid, accessToken: session.accessToken || null };
  }
  if (process.env.MOCK_LOGIN === "true") {
    return { accountUuid: MOCK_USER_ACCOUNT_UUID, accessToken: null };
  }
  return null;
}
