"use server";

import { gatewayOrigin } from "@/config/apiuri";
import { apiMode } from "@/lib/apiMode";
import { readSession } from "@/lib/session";

export type ChatSocketTicket = { url: string; token: string; userId: string };

/**
 * 브라우저가 채팅 소켓을 열 때 필요한 값. 가짜 데이터 모드면 null (화면은 서버 액션으로 보낸다).
 * 주소는 LIVE_WS_URL, 비우면 게이트웨이의 /ws. https 화면에서는 wss 주소여야 한다.
 */
export async function chatSocketTicketAction(): Promise<ChatSocketTicket | null> {
  if (apiMode() !== "api") return null;
  const session = await readSession();
  if (!session?.accountUuid || !session.accessToken) return null;
  const url = process.env.LIVE_WS_URL?.trim() || `${gatewayOrigin().replace(/^http/, "ws")}/ws`;
  return { url, token: session.accessToken, userId: session.accountUuid };
}
