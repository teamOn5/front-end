/**
 * access JWT 의 payload 를 읽는다 (서명 확인 X).
 * auth-service 에서 서버가 직접 받은 토큰에만 쓴다. 토큰 검증은 게이트웨이가 한다.
 */
export type AccessTokenClaims = {
  sub?: string;
  role?: string;
  exp?: number;
};

export function readAccessTokenClaims(token: string): AccessTokenClaims {
  const payload = token.split(".")[1];
  if (!payload) return {};
  try {
    const parsed: unknown = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return parsed && typeof parsed === "object" ? (parsed as AccessTokenClaims) : {};
  } catch {
    return {};
  }
}
