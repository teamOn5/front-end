import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

import { loginWithCredentials } from "@/service/auth/authService";

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        loginId: { label: "아이디", type: "text" },
        password: { label: "비밀번호", type: "password" },
      },
      async authorize(credentials) {
        const loginId = credentials?.loginId?.trim();
        const password = credentials?.password;
        if (!loginId || !password) return null;

        const result = await loginWithCredentials(loginId, password);
        if (!result.ok) return null;

        return {
          id: result.accountUuid,
          accountUuid: result.accountUuid,
          accessToken: result.accessToken,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.accountUuid = user.accountUuid;
        token.accessToken = user.accessToken;
      }
      delete token.name;
      delete token.email;
      delete token.picture;
      return token;
    },
    async session({ session, token }) {
      session.accountUuid = token.accountUuid ?? "";
      session.accessToken = token.accessToken ?? "";
      session.user = { name: undefined, email: undefined, image: undefined };
      return session;
    },
  },
};
