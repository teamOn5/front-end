import type { OAuthProvider } from "@/service/auth/authPort";

/** 인가 요청을 시작한 브라우저인지 확인하는 쿠키 */
export const OAUTH_STATE_COOKIE = "livepick-oauth-state";

const PROVIDERS = {
  google: {
    authorizeUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    scope: "openid email profile",
    env: "GOOGLE",
  },
  kakao: {
    authorizeUrl: "https://kauth.kakao.com/oauth/authorize",
    scope: "",
    env: "KAKAO",
  },
} as const;

export function isOAuthProvider(value: string): value is OAuthProvider {
  return value === "google" || value === "kakao";
}

/**
 * 제공자 로그인 화면 주소. 설정이 없으면 null.
 * {GOOGLE|KAKAO}_CLIENT_ID · _REDIRECT_URI 는 auth-service 와 같은 값이어야 한다 (secret 은 프론트에 두지 않는다).
 */
export function oauthAuthorizeUrl(provider: OAuthProvider, state: string) {
  const { authorizeUrl, scope, env } = PROVIDERS[provider];
  const clientId = process.env[`${env}_CLIENT_ID`]?.trim();
  const redirectUri = process.env[`${env}_REDIRECT_URI`]?.trim();
  if (!clientId || !redirectUri) return null;
  const url = new URL(authorizeUrl);
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  if (scope) url.searchParams.set("scope", scope);
  url.searchParams.set("state", state);
  return url.toString();
}

export function matchesOAuthState(
  cookieHeader: string | undefined,
  provider: OAuthProvider,
  state: string
) {
  if (!state) return false;
  const saved = cookieHeader
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${OAUTH_STATE_COOKIE}=`))
    ?.slice(OAUTH_STATE_COOKIE.length + 1);
  return saved !== undefined && decodeURIComponent(saved) === `${provider}:${state}`;
}
