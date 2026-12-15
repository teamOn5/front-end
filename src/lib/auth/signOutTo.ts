import { signOut } from "next-auth/react";

/**
 * 로그아웃하고 지금 보고 있는 사이트의 path 로 옮긴다.
 * signOut 의 callbackUrl 은 NEXTAUTH_URL 을 기준으로 풀려서, 접속 주소(포트·도메인)가 다르면 다른 곳으로 간다.
 */
export async function signOutTo(path = "/") {
  await signOut({ redirect: false });
  window.location.assign(path);
}
