"use server";

import type { ActionResult } from "@/lib/media/mediaTypes";
import { validateNoticeDraft, type NoticeDraft } from "@/lib/seller/noticeRules";
import { requireShopMember } from "@/lib/seller/ownerAccess";
import { shopNoticeService } from "@/service/shop/notice";
import {
  CLEAR_NOTICE_BANNER,
  type ShopNotice,
  type ShopNoticeBody,
} from "@/service/shop/notice/shopNoticePort";

/** 한 번에 가져올 공지 수 (목록은 화면에서 분류·검색한다) */
const PAGE_SIZE = 100;

async function latest(request: { shopUuid: string; accessToken: string | null }) {
  const response = await shopNoticeService().getNotices(request, 0, PAGE_SIZE);
  return response.data?.content ?? [];
}

type SaveInput = {
  draft: NoticeDraft;
  /** 수정이면 공지 UUID, 새 공지면 null */
  noticeUuid: string | null;
  /** 수정 전 배너 mediaId (바뀐 경우에만 보낸다) */
  previousBannerMediaId: string | null;
  isPinned: boolean;
  /** 예약 게시 시각 (브라우저에서 ISO 로 바꿔 보낸다. 시간대가 브라우저 기준이어야 해서) */
  scheduledAt: string | null;
};

/** SHOP-18 등록 / SHOP-20 수정 → 최신 목록 */
export async function saveNoticeAction(
  shopUuid: string,
  input: SaveInput
): Promise<ActionResult<{ saved: ShopNotice; notices: ShopNotice[] }>> {
  const member = await requireShopMember(shopUuid);
  if (!member.ok) return member;
  const { draft } = input;
  const scheduledAt = draft.publishMode === "SCHEDULED" ? input.scheduledAt : null;
  // 서버에서 한 번 더 확인 (예약 시각은 ISO 값으로 비교)
  const errors = Object.values(
    validateNoticeDraft({ ...draft, scheduledLocal: scheduledAt ?? "" }, Date.now())
  );
  if (errors.length > 0) return { ok: false, message: errors[0] ?? "입력값을 확인해 주세요." };

  const body: ShopNoticeBody = {
    noticeTitle: draft.noticeTitle.trim(),
    noticeContent: draft.noticeContent.trim(),
    isPinned: input.isPinned,
    noticeCategory: draft.noticeCategory,
    isVisible: true,
    scheduledAt,
  };
  // 배너: 새 공지는 있을 때만, 수정은 바뀌었을 때만 (지우면 빈 문자열)
  const bannerMediaId = draft.banner?.mediaId ?? null;
  if (input.noticeUuid === null) {
    if (bannerMediaId) body.bannerMediaId = bannerMediaId;
  } else if (bannerMediaId !== input.previousBannerMediaId) {
    body.bannerMediaId = bannerMediaId ?? CLEAR_NOTICE_BANNER;
  }

  const request = { shopUuid, accessToken: member.accessToken };
  const service = shopNoticeService();
  const response =
    input.noticeUuid === null
      ? await service.createNotice(request, body)
      : await service.updateNotice(request, input.noticeUuid, body);
  if (!response.data)
    return { ok: false, message: response.message || "공지를 저장하지 못했어요." };
  return { ok: true, data: { saved: response.data, notices: await latest(request) } };
}

/** 노출 스위치 (SHOP-20 수정에 같은 내용 + isVisible 만 바꿔 보낸다) → 최신 목록 */
export async function toggleNoticeVisibleAction(
  shopUuid: string,
  notice: ShopNotice,
  isVisible: boolean
): Promise<ActionResult<ShopNotice[]>> {
  const member = await requireShopMember(shopUuid);
  if (!member.ok) return member;
  const request = { shopUuid, accessToken: member.accessToken };
  const response = await shopNoticeService().updateNotice(request, notice.noticeUuid, {
    noticeTitle: notice.noticeTitle,
    noticeContent: notice.noticeContent,
    isPinned: notice.isPinned,
    noticeCategory: notice.noticeCategory,
    isVisible,
    scheduledAt: notice.scheduledAt,
  });
  if (!response.data)
    return { ok: false, message: response.message || "노출 상태를 바꾸지 못했어요." };
  return { ok: true, data: await latest(request) };
}

/** SHOP-21 삭제 → 최신 목록 */
export async function deleteNoticeAction(
  shopUuid: string,
  noticeUuid: string
): Promise<ActionResult<ShopNotice[]>> {
  const member = await requireShopMember(shopUuid);
  if (!member.ok) return member;
  const request = { shopUuid, accessToken: member.accessToken };
  const response = await shopNoticeService().deleteNotice(request, noticeUuid);
  if (response.status < 200 || response.status >= 300) {
    return { ok: false, message: response.message || "공지를 삭제하지 못했어요." };
  }
  return { ok: true, data: await latest(request) };
}
