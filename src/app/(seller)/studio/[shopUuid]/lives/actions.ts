"use server";

import { LIVE_CHAT_MAX_LENGTH } from "@/lib/live/liveRules";
import { mediaResult } from "@/lib/media/mediaErrors";
import type {
  ActionResult,
  MediaUploadRequest,
  MediaUploadTicket,
  UploadedMedia,
} from "@/lib/media/mediaTypes";
import { requireShopMember } from "@/lib/seller/ownerAccess";
import { getStudioContext } from "@/lib/seller/studioContext";
import {
  SELLER_LIVE_RULES,
  toLiveCreateBody,
  toLiveUpdateBody,
  validateLiveDraft,
  type LiveDraft,
} from "@/lib/seller/sellerLiveRules";
import { liveChatService } from "@/service/live/chat";
import type { LiveChatMessage } from "@/service/live/chat/liveChatPort";
import type { LiveDetail } from "@/service/live/detail/liveDetailPort";
import { liveMediaService } from "@/service/live/media";
import { LIVE_MEDIA_PURPOSES, type LiveMediaPurpose } from "@/service/live/media/liveMediaPort";
import { sellerLiveService } from "@/service/live/seller";

import { takenSlots } from "./liveFormData";
import type {
  SellerLiveCreated,
  SellerLiveItem,
  SellerLivePreflight,
  SellerLiveQuery,
  SellerLiveStatusCounts,
} from "@/service/live/seller/sellerLivePort";
import type { ApiResponse } from "@/types/response/apiResponse";
import type { PageResult } from "@/types/response/pageResult";

function result<T>(response: ApiResponse<T>, fallback: string): ActionResult<T> {
  if (response.status >= 200 && response.status < 300)
    return { ok: true, data: response.data as T };
  return { ok: false, message: response.message || fallback };
}

async function member(shopUuid: string) {
  const access = await requireShopMember(shopUuid);
  if (!access.ok) return access;
  return { ok: true as const, request: { shopUuid, accessToken: access.accessToken } };
}

export type LiveListResult = {
  page: PageResult<SellerLiveItem>;
  counts: SellerLiveStatusCounts | null;
};

/** LIVE-09 목록 + LIVE-33 상태별 개수 (같은 검색어·카테고리) */
export async function searchLivesAction(
  shopUuid: string,
  query: SellerLiveQuery
): Promise<ActionResult<LiveListResult>> {
  const access = await member(shopUuid);
  if (!access.ok) return access;
  const service = sellerLiveService();
  const keyword = query.keyword.trim().slice(0, 20);
  const [list, counts] = await Promise.all([
    service.getLives(access.request, { ...query, keyword, size: Math.min(query.size, 50) }),
    service.getStatusCounts(access.request, { category: query.category, keyword }),
  ]);
  if (!list.data) return { ok: false, message: list.message || "라이브 목록을 불러오지 못했어요." };
  return { ok: true, data: { page: list.data, counts: counts.data } };
}

/** LIVE-01 라이브 생성 (사진은 mediaId 로) */
export async function createLiveAction(
  shopUuid: string,
  draft: LiveDraft
): Promise<ActionResult<SellerLiveCreated>> {
  const access = await member(shopUuid);
  if (!access.ok) return access;
  const errors = Object.values(
    validateLiveDraft(draft, Date.now(), await takenSlots(access.request))
  );
  if (errors.length > 0) return { ok: false, message: errors[0] ?? "입력값을 확인해 주세요." };
  if (!draft.thumbnail?.mediaId) return { ok: false, message: "방송 썸네일을 다시 올려 주세요." };
  const service = sellerLiveService();
  const created = await service.createLive(access.request, toLiveCreateBody(draft));
  if (!created.data) return { ok: false, message: created.message || "라이브를 만들지 못했어요." };
  // (임시) 채팅 설정은 생성 요청에 없어 만든 뒤 LIVE-15 로 따로 맞춘다
  if (!draft.chatEnabled)
    await service.updateChatSetting(access.request, created.data.liveId, false);
  return { ok: true, data: created.data };
}

/** (임시) LIVE-02 라이브 수정 + LIVE-15 채팅 설정 */
export async function updateLiveAction(
  shopUuid: string,
  liveId: string,
  draft: LiveDraft,
  chatChanged: boolean
): Promise<ActionResult<null>> {
  const access = await member(shopUuid);
  if (!access.ok) return access;
  const errors = Object.values(
    validateLiveDraft(draft, Date.now(), await takenSlots(access.request), liveId)
  );
  if (errors.length > 0) return { ok: false, message: errors[0] ?? "입력값을 확인해 주세요." };
  const service = sellerLiveService();
  const updated = await service.updateLive(access.request, liveId, toLiveUpdateBody(draft));
  if (updated.status >= 300)
    return { ok: false, message: updated.message || "라이브를 수정하지 못했어요." };
  if (chatChanged)
    return result(
      await service.updateChatSetting(access.request, liveId, draft.chatEnabled),
      "채팅 설정을 바꾸지 못했어요."
    );
  return { ok: true, data: null };
}

/** (임시) LIVE-07 방송 전 라이브 취소 */
export async function cancelLiveAction(
  shopUuid: string,
  liveId: string
): Promise<ActionResult<null>> {
  const access = await member(shopUuid);
  if (!access.ok) return access;
  return result(
    await sellerLiveService().cancelLive(access.request, liveId),
    "라이브를 취소하지 못했어요."
  );
}

/** LIVE-19 상세 다시 읽기 (방송 준비 화면: 시청자 수·쿠폰 공개) */
export async function sellerLiveDetailAction(
  shopUuid: string,
  liveId: string
): Promise<ActionResult<LiveDetail>> {
  const access = await member(shopUuid);
  if (!access.ok) return access;
  const response = await sellerLiveService().getLive(access.request, liveId);
  if (!response.data)
    return { ok: false, message: response.message || "라이브를 불러오지 못했어요." };
  return { ok: true, data: response.data };
}

/** LIVE-10 송출 사전 점검 (OBS 연결·시작 가능 여부) */
export async function preflightAction(
  shopUuid: string,
  liveId: string
): Promise<ActionResult<SellerLivePreflight>> {
  const access = await member(shopUuid);
  if (!access.ok) return access;
  const response = await sellerLiveService().getPreflight(access.request, liveId);
  if (!response.data)
    return { ok: false, message: response.message || "송출 상태를 확인하지 못했어요." };
  return { ok: true, data: response.data };
}

/** LIVE-11 방송 시작 */
export async function startLiveAction(
  shopUuid: string,
  liveId: string
): Promise<ActionResult<null>> {
  const access = await member(shopUuid);
  if (!access.ok) return access;
  return result(
    await sellerLiveService().startLive(access.request, liveId),
    "방송을 시작하지 못했어요."
  );
}

/** LIVE-12 방송 종료 (진행 중 → 가짜) */
export async function endLiveAction(shopUuid: string, liveId: string): Promise<ActionResult<null>> {
  const access = await member(shopUuid);
  if (!access.ok) return access;
  return result(
    await sellerLiveService().terminateLive(access.request, liveId),
    "방송을 종료하지 못했어요."
  );
}

/** (임시) LIVE-15 채팅 켜기·끄기 */
export async function chatSettingAction(
  shopUuid: string,
  liveId: string,
  chatEnabled: boolean
): Promise<ActionResult<null>> {
  const access = await member(shopUuid);
  if (!access.ok) return access;
  return result(
    await sellerLiveService().updateChatSetting(access.request, liveId, chatEnabled),
    "채팅 설정을 바꾸지 못했어요."
  );
}

/** (임시) LIVE-16 판매자 공지 등록·수정 */
export async function saveNoticeAction(
  shopUuid: string,
  liveId: string,
  content: string
): Promise<ActionResult<null>> {
  const text = content.trim();
  if (!text) return { ok: false, message: "공지 내용을 입력해 주세요." };
  if (text.length > SELLER_LIVE_RULES.noticeMax)
    return { ok: false, message: `공지는 ${SELLER_LIVE_RULES.noticeMax}자까지 입력할 수 있어요.` };
  const access = await member(shopUuid);
  if (!access.ok) return access;
  return result(
    await sellerLiveService().updateNotice(access.request, liveId, text),
    "공지를 저장하지 못했어요."
  );
}

/** (임시) LIVE-17 판매자 공지 내리기 */
export async function deleteNoticeAction(
  shopUuid: string,
  liveId: string
): Promise<ActionResult<null>> {
  const access = await member(shopUuid);
  if (!access.ok) return access;
  return result(
    await sellerLiveService().deleteNotice(access.request, liveId),
    "공지를 내리지 못했어요."
  );
}

/** LIVE-23 채팅 내역 (방송 준비 화면) */
export async function sellerChatMessagesAction(
  shopUuid: string,
  liveId: string
): Promise<ActionResult<LiveChatMessage[]>> {
  const access = await member(shopUuid);
  if (!access.ok) return access;
  const response = await liveChatService().getMessages(
    { accessToken: access.request.accessToken },
    liveId
  );
  return result({ ...response, data: response.data ?? [] }, "채팅을 불러오지 못했어요.");
}

/** LIVE-24 채팅 보내기 (판매자·진행자 메시지는 사용자 화면 상단에 고정된다) */
export async function sellerSendChatAction(
  shopUuid: string,
  liveId: string,
  clientMessageId: string,
  content: string
): Promise<ActionResult<LiveChatMessage>> {
  const text = content.trim();
  if (!text) return { ok: false, message: "메시지를 입력해 주세요." };
  if (text.length > LIVE_CHAT_MAX_LENGTH)
    return { ok: false, message: `채팅은 ${LIVE_CHAT_MAX_LENGTH}자까지 보낼 수 있어요.` };
  const access = await member(shopUuid);
  if (!access.ok) return access;
  // 판매자 대시보드에서 치는 채팅은 쇼핑몰(판매자) 메시지. 이름은 쇼핑몰 이름
  const { shop } = await getStudioContext(shopUuid);
  const response = await liveChatService().send?.(
    { accessToken: access.request.accessToken },
    liveId,
    { clientMessageId, content: text },
    { nickname: shop.name, role: "SELLER" }
  );
  if (!response?.data)
    return { ok: false, message: response?.message || "메시지를 보내지 못했어요." };
  return { ok: true, data: response.data };
}

/** 썸네일·호스트 사진 업로드 주소 받기 (공통 미디어 업로드 1단계, live-service) */
export async function requestLiveMediaUploadAction(
  shopUuid: string,
  request: MediaUploadRequest
): Promise<ActionResult<MediaUploadTicket>> {
  if (!LIVE_MEDIA_PURPOSES.includes(request.purpose as LiveMediaPurpose))
    return { ok: false, message: "알 수 없는 파일 용도예요." };
  const access = await requireShopMember(shopUuid);
  if (!access.ok) return access;
  const response = await liveMediaService().requestUploadUrl(request, access.accessToken);
  return mediaResult(response, "업로드 주소를 받지 못했어요.");
}

/** 업로드 완료 알리기 → mediaId (공통 미디어 업로드 3단계) */
export async function completeLiveMediaUploadAction(
  shopUuid: string,
  uploadId: string
): Promise<ActionResult<UploadedMedia>> {
  const access = await requireShopMember(shopUuid);
  if (!access.ok) return access;
  const response = await liveMediaService().completeUpload(uploadId, access.accessToken);
  return mediaResult(response, "업로드를 마무리하지 못했어요.");
}
