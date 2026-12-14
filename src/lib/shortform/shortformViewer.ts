import { apiMode } from "@/lib/apiMode";
import { readSession } from "@/lib/session";
import type { ShortformViewer } from "@/service/shortform/viewer/shortformViewerPort";

/** 화면 확인용 강제 보기 (?preview=member|guest). API_MODE=mock 일 때만 듣는다 */
export type ShortformPreview = "member" | "guest";

export type ShortformAudience = {
  /** 회원 기능(좋아요·댓글·장바구니·구매)을 쓸 수 있는지 */
  isMember: boolean;
  /** 게이트웨이로 보낼 토큰. 로그인 전이면 null */
  viewer: ShortformViewer | null;
};

export function parsePreview(value: unknown): ShortformPreview | null {
  return value === "member" || value === "guest" ? value : null;
}

/**
 * 숏폼은 로그인 전에도 본다. 회원 기능만 로그인한 사람에게 연다.
 * - 로그인 세션이 있거나 MOCK_LOGIN=true 면 회원
 * - API_MODE=mock 이면 ?preview=member|guest 로 강제할 수 있다 (로그인 없이 화면 확인용)
 */
export async function readShortformAudience(
  preview: ShortformPreview | null = null
): Promise<ShortformAudience> {
  const session = await readSession();
  if (apiMode() === "mock" && preview) {
    return {
      isMember: preview === "member",
      viewer: preview === "member" ? { accessToken: session?.accessToken || null } : null,
    };
  }
  if (session?.accountUuid) {
    return { isMember: true, viewer: { accessToken: session.accessToken || null } };
  }
  if (process.env.MOCK_LOGIN === "true") return { isMember: true, viewer: { accessToken: null } };
  return { isMember: false, viewer: null };
}
