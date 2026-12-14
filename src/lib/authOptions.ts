import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

import { firstFieldError } from "@/lib/api/apiErrors";
import { packAuthError } from "@/lib/auth/authErrors";
import { isSignUpRole, toAccountRole } from "@/lib/auth/authRules";
import { readAccessTokenClaims } from "@/lib/auth/jwtPayload";
import { isOAuthProvider, matchesOAuthState } from "@/lib/auth/oauth";
import { sessionSecret } from "@/lib/auth/sessionSecret";
import {
  DEFAULT_ACCESS_MS,
  fromTokenData,
  refreshAccessToken,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/auth/sessionTokens";
import { authService } from "@/service/auth";

/** access 만료 이 시간 전에 미리 갱신한다 */
const REFRESH_MARGIN_MS = 30_000;

function text(value: string | undefined) {
  return value?.trim() ?? "";
}

export const authOptions: NextAuthOptions = {
  secret: sessionSecret(),
  session: { strategy: "jwt", maxAge: SESSION_MAX_AGE_SECONDS },
  pages: { signIn: "/login" },
  providers: [
    /** 로그인: POST /api/v1/auth/login */
    CredentialsProvider({
      id: "credentials",
      name: "Credentials",
      credentials: {
        loginId: { label: "아이디", type: "text" },
        password: { label: "비밀번호", type: "password" },
      },
      async authorize(credentials) {
        const loginId = text(credentials?.loginId);
        const password = credentials?.password ?? "";
        if (!loginId || !password) {
          throw new Error(packAuthError("AUTH4000", "아이디와 비밀번호를 입력해 주세요."));
        }

        const response = await authService().login(loginId, password);
        if (!response.data?.accountUuid || !response.data.accessToken) {
          throw new Error(packAuthError(response.code, response.message));
        }
        return fromTokenData(response.data);
      },
    }),

    /**
     * 회원가입: POST /api/v1/auth/signup. 성공하면 바로 로그인된 토큰이 온다.
     * role 은 화면 진입 경로(/signup = MEMBER, /seller/signup = SELLER)로 정해진 "가입 신청 종류"일 뿐이고,
     * 세션에는 서버가 돌려준 role 을 넣는다.
     */
    CredentialsProvider({
      id: "signup",
      name: "SignUp",
      credentials: {
        role: { type: "text" },
        loginId: { type: "text" },
        password: { type: "password" },
        email: { type: "text" },
        nickname: { type: "text" },
        displayName: { type: "text" },
        contact: { type: "text" },
        emailVerificationToken: { type: "text" },
      },
      async authorize(credentials) {
        const role = text(credentials?.role).toUpperCase();
        const request = {
          role: isSignUpRole(role) ? role : "MEMBER",
          loginId: text(credentials?.loginId),
          password: credentials?.password ?? "",
          email: text(credentials?.email),
          nickname: text(credentials?.nickname),
          displayName: text(credentials?.displayName),
          contact: text(credentials?.contact),
          emailVerificationToken: text(credentials?.emailVerificationToken),
        } as const;

        const response = await authService().signUp(request);
        const data = response.data;
        if (!data?.accessToken) {
          // 입력값 오류(COMMON4000)면 백엔드가 준 첫 번째 필드 안내를 보낸다
          const fieldError = firstFieldError(response);
          throw new Error(
            packAuthError(response.code, fieldError?.message || response.message, fieldError?.field)
          );
        }

        // 가입 응답에는 accountUuid 가 없다 → access JWT 의 sub
        const claims = readAccessTokenClaims(data.accessToken);
        if (!claims.sub) {
          throw new Error(
            packAuthError("AUTH5022", "가입은 되었지만 로그인하지 못했어요. 로그인해 주세요.")
          );
        }
        return {
          id: claims.sub,
          accountUuid: claims.sub,
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          accessExpiresAt: claims.exp ? claims.exp * 1000 : Date.now() + DEFAULT_ACCESS_MS,
          role: toAccountRole(data.role ?? claims.role),
        };
      },
    }),

    /** 간편 로그인: POST /api/v1/auth/oauth/{provider}. 처음이면 서버가 일반 회원으로 가입시킨다 */
    CredentialsProvider({
      id: "social",
      name: "Social",
      credentials: {
        provider: { type: "text" },
        code: { type: "text" },
        state: { type: "text" },
      },
      async authorize(credentials, request) {
        const provider = text(credentials?.provider);
        const code = text(credentials?.code);
        const cookie = request.headers?.cookie;
        if (
          !isOAuthProvider(provider) ||
          !code ||
          !matchesOAuthState(cookie, provider, text(credentials?.state))
        ) {
          throw new Error(packAuthError("AUTH4015", "간편 로그인을 처음부터 다시 시도해 주세요."));
        }
        const response = await authService().oauthLogin(provider, code);
        if (!response.data?.accountUuid || !response.data.accessToken) {
          throw new Error(packAuthError(response.code, response.message));
        }
        return fromTokenData(response.data);
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.accountUuid = user.accountUuid;
        token.accessToken = user.accessToken;
        token.refreshToken = user.refreshToken;
        token.accessExpiresAt = user.accessExpiresAt;
        token.role = user.role;
        token.error = undefined;
      }
      delete token.name;
      delete token.email;
      delete token.picture;

      if (!token.accessToken || !token.accessExpiresAt) return token;
      if (Date.now() < token.accessExpiresAt - REFRESH_MARGIN_MS) return token;
      return refreshAccessToken(token);
    },
    async session({ session, token }) {
      const accountUuid = token.accountUuid ?? "";
      const role = toAccountRole(token.role);
      session.accountUuid = accountUuid;
      session.accessToken = token.accessToken ?? "";
      session.role = role;
      session.error = token.error;
      session.user = { accountUuid, role, name: undefined, email: undefined, image: undefined };
      return session;
    },
  },
  events: {
    /** 로그아웃: auth-service 에도 알려 access 를 폐기한다 (실패해도 화면 로그아웃은 진행) */
    async signOut({ token }) {
      if (!token?.accessToken) return;
      // access 가 이미 끝났으면 로그아웃이 거절되므로 먼저 갱신해 서버 세션까지 끊는다
      const live =
        token.accessExpiresAt && Date.now() >= token.accessExpiresAt
          ? await refreshAccessToken(token)
          : token;
      if (live.accessToken) {
        await authService()
          .logout(live.accessToken)
          .catch(() => undefined);
      }
    },
  },
};
