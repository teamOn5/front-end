import "next-auth";
import "next-auth/jwt";
import type { DefaultSession } from "next-auth";

/** auth-service 계정 종류 (service/auth/authPort 의 AccountRole 과 같다) */
type AccountRole = "MEMBER" | "SELLER" | "MANAGER";

declare module "next-auth" {
  interface Session {
    accountUuid: string;
    accessToken: string;
    /** 서버가 준 계정 역할. 화면 분기(스토어 / 셀러 스튜디오)는 이 값으로만 한다 */
    role: AccountRole;
    /** refresh 실패 등 → 다시 로그인 필요 */
    error?: "RefreshTokenError";
    user: { accountUuid: string; role: AccountRole } & DefaultSession["user"];
  }

  interface User {
    accountUuid: string;
    accessToken: string;
    refreshToken: string;
    /** access 만료 시각(ms) */
    accessExpiresAt: number;
    role: AccountRole;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accountUuid?: string;
    accessToken?: string;
    refreshToken?: string;
    accessExpiresAt?: number;
    role?: AccountRole;
    error?: "RefreshTokenError";
  }
}
