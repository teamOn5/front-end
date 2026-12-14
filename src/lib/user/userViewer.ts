import { redirect } from "next/navigation";

import { loginRequiredHref } from "@/config/auth/loginRequired";
import { readSession } from "@/lib/session";
import { MOCK_USER_ACCOUNT_UUID } from "@/service/profile/profileData";

/** 마이페이지를 보는 로그인 사용자 */
export type UserViewer = {
  accountUuid: string;
  /** 백엔드로 보내는 토큰. 가짜 로그인(MOCK_LOGIN)이면 null */
  accessToken: string | null;
};

/**
 * 로그인 사용자 (헤더와 같은 기준)
 * - 로그인 세션이 있으면 그 계정
 * - MOCK_LOGIN=true 면 가짜 사용자
 * - 그 밖에는 null
 */
export async function readUserViewer(): Promise<UserViewer | null> {
  const session = await readSession();
  if (session?.accountUuid) {
    return { accountUuid: session.accountUuid, accessToken: session.accessToken || null };
  }
  if (process.env.MOCK_LOGIN === "true") {
    return { accountUuid: MOCK_USER_ACCOUNT_UUID, accessToken: null };
  }
  return null;
}

/**
 * 회원 전용 화면용. 로그인 전이면 로그인 화면으로 보낸다 (돌아올 주소 포함).
 * 로그인 화면에는 "로그인이 필요합니다 / ○○ 기능은 로그인 후 이용하실 수 있습니다" 창이 뜬다.
 */
export async function requireUserViewer(callbackPath: string): Promise<UserViewer> {
  const viewer = await readUserViewer();
  if (!viewer) redirect(loginRequiredHref(callbackPath));
  return viewer;
}
