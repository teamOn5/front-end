import { readSession } from "@/lib/session";
import type { LiveViewer } from "@/service/live/detail/liveDetailPort";

/**
 * 라이브는 로그인한 사람만 본다 (LIVE-19 가 로그인 필수).
 * 로그인 전이면 null. MOCK_LOGIN=true 면 가짜 로그인으로 본다 (헤더와 같은 기준).
 */
export async function readLiveViewer(): Promise<LiveViewer | null> {
  const session = await readSession();
  if (session?.accountUuid) return { accessToken: session.accessToken || null };
  if (process.env.MOCK_LOGIN === "true") return { accessToken: null };
  return null;
}
