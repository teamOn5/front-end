import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    accountUuid: string;
    accessToken: string;
  }

  interface User {
    accountUuid: string;
    accessToken: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accountUuid?: string;
    accessToken?: string;
  }
}
