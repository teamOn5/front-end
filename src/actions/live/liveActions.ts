"use server";

import { readLiveViewer } from "@/lib/live/liveViewer";
import { LIVE_CHAT_MAX_LENGTH } from "@/lib/live/liveRules";
import type { ActionResult } from "@/lib/media/mediaTypes";
import { liveChatService } from "@/service/live/chat";
import type { LiveChatMessage } from "@/service/live/chat/liveChatPort";
import { liveDetailService } from "@/service/live/detail";
import type { LiveDetail, UpcomingLive } from "@/service/live/detail/liveDetailPort";
import { liveInteractionService } from "@/service/live/interaction";
import type { LiveReservation } from "@/service/live/interaction/liveInteractionPort";
import type { ApiResponse } from "@/types/response/apiResponse";

const LOGIN_REQUIRED = "로그인이 필요해요.";

function result<T>(response: ApiResponse<T>, fallback: string): ActionResult<T> {
  if (response.status >= 200 && response.status < 300) {
    return { ok: true, data: response.data as T };
  }
  return { ok: false, message: response.message || fallback };
}

/** LIVE-19 상세 다시 읽기 (상태·시청자 수·쿠폰 공개를 몇 초마다 맞춘다) */
export async function refreshLiveAction(liveId: string): Promise<ActionResult<LiveDetail>> {
  const viewer = await readLiveViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const response = await liveDetailService().getDetail(viewer, liveId);
  if (!response.data)
    return { ok: false, message: response.message || "라이브를 불러오지 못했어요." };
  return { ok: true, data: response.data };
}

/** LIVE-18 곧 시작하는 라이브 ("이어서 진행되는 라이브") */
export async function upcomingLivesAction(): Promise<ActionResult<UpcomingLive[]>> {
  const viewer = await readLiveViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const response = await liveDetailService().getUpcoming(viewer, 3);
  return result({ ...response, data: response.data ?? [] }, "라이브 목록을 불러오지 못했어요.");
}

/** LIVE-20 입장 / 하트비트 / LIVE-21 퇴장 (실패해도 화면은 그대로 둔다) */
export async function enterLiveAction(liveId: string, deviceId: string): Promise<void> {
  const viewer = await readLiveViewer();
  if (viewer) await liveInteractionService().enter(viewer, liveId, deviceId);
}

export async function heartbeatLiveAction(liveId: string, deviceId: string): Promise<void> {
  const viewer = await readLiveViewer();
  if (!viewer) return;
  const service = liveInteractionService();
  const response = await service.heartbeat(viewer, liveId, deviceId);
  // 세션이 끊겼으면(60초 넘게 못 보냄) 다시 입장한다
  if (response.status >= 400 && response.status < 500) {
    await service.enter(viewer, liveId, deviceId);
  }
}

export async function leaveLiveAction(liveId: string, deviceId: string): Promise<void> {
  const viewer = await readLiveViewer();
  if (viewer) await liveInteractionService().leave(viewer, liveId, deviceId);
}

/** LIVE-27 알림 예약 / LIVE-28 예약 취소 */
export async function toggleReservationAction(
  liveId: string,
  reserve: boolean
): Promise<ActionResult<LiveReservation>> {
  const viewer = await readLiveViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const service = liveInteractionService();
  const response = reserve
    ? await service.reserve(viewer, liveId)
    : await service.cancelReservation(viewer, liveId);
  return result(
    response,
    reserve ? "알림 예약을 하지 못했어요." : "알림 예약을 취소하지 못했어요."
  );
}

/** LIVE-26 라이브 쿠폰 받기 */
export async function claimLiveCouponsAction(
  liveId: string,
  couponIds: string[]
): Promise<ActionResult<string[]>> {
  const viewer = await readLiveViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  if (couponIds.length === 0) return { ok: false, message: "받을 수 있는 쿠폰이 없어요." };
  const response = await liveInteractionService().claimCoupons(viewer, liveId, couponIds);
  if (!response.data) return { ok: false, message: response.message || "쿠폰을 받지 못했어요." };
  return { ok: true, data: response.data.claimedCouponIds };
}

/** LIVE-23 채팅 내역 */
export async function chatMessagesAction(liveId: string): Promise<ActionResult<LiveChatMessage[]>> {
  const viewer = await readLiveViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const response = await liveChatService().getMessages(viewer, liveId);
  return result({ ...response, data: response.data ?? [] }, "채팅을 불러오지 못했어요.");
}

/** LIVE-24 채팅 보내기 (1~100자) */
export async function sendChatAction(
  liveId: string,
  clientMessageId: string,
  content: string
): Promise<ActionResult<LiveChatMessage>> {
  const viewer = await readLiveViewer();
  if (!viewer) return { ok: false, message: LOGIN_REQUIRED };
  const text = content.trim();
  if (!text) return { ok: false, message: "메시지를 입력해 주세요." };
  if (text.length > LIVE_CHAT_MAX_LENGTH) {
    return { ok: false, message: `채팅은 ${LIVE_CHAT_MAX_LENGTH}자까지 보낼 수 있어요.` };
  }
  const response = await liveChatService().send?.(viewer, liveId, {
    clientMessageId,
    content: text,
  });
  if (!response?.data)
    return { ok: false, message: response?.message || "메시지를 보내지 못했어요." };
  return { ok: true, data: response.data };
}
