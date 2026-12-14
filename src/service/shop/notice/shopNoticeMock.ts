import { randomUUID } from "node:crypto";

import { mockOk } from "@/service/mockOk";
import type { ApiResponse } from "@/types/response/apiResponse";

import { seedShopNotices } from "./shopNoticeData";
import { CLEAR_NOTICE_BANNER, type ShopNotice, type ShopNoticePort } from "./shopNoticePort";

/**
 * 가짜 저장소 (쇼핑몰마다 공지 14건). 개발 서버가 켜져 있는 동안 등록·수정한 공지가 남는다.
 * 화면(라우트)마다 모듈이 따로 올라올 수 있어서 globalThis 에 하나만 둔다.
 */
const shared = globalThis as typeof globalThis & {
  __livepickShopNoticeStoreV1?: Map<string, ShopNotice[]>;
};
shared.__livepickShopNoticeStoreV1 ??= new Map();
const store = shared.__livepickShopNoticeStoreV1;

function noticesOf(shopUuid: string) {
  let list = store.get(shopUuid);
  if (!list) {
    list = seedShopNotices(Date.now());
    store.set(shopUuid, list);
  }
  return list;
}

function notFound<T>(): ApiResponse<T> {
  return {
    status: 404,
    code: "SHOP4041",
    message: "공지를 찾을 수 없습니다.",
    data: null,
    errors: null,
  };
}

/** 고정 공지 먼저, 그다음 최신 등록순 */
function sorted(list: ShopNotice[]) {
  return [...list].sort(
    (a, b) => Number(b.isPinned) - Number(a.isPinned) || b.createdAt.localeCompare(a.createdAt)
  );
}

export const shopNoticeMock: ShopNoticePort = {
  async getNotices({ shopUuid }, page, size) {
    const all = sorted(noticesOf(shopUuid));
    const totalPages = Math.max(1, Math.ceil(all.length / size));
    return mockOk({
      content: structuredClone(all.slice(page * size, (page + 1) * size)),
      page,
      size,
      totalElements: all.length,
      totalPages,
      hasNext: page < totalPages - 1,
    });
  },

  async createNotice({ shopUuid }, body) {
    const now = new Date().toISOString();
    const created: ShopNotice = {
      noticeUuid: randomUUID(),
      noticeTitle: body.noticeTitle,
      noticeContent: body.noticeContent,
      isPinned: body.isPinned,
      publishedAt: body.scheduledAt ? null : now,
      createdAt: now,
      updatedAt: now,
      noticeCategory: body.noticeCategory,
      isVisible: body.isVisible,
      scheduledAt: body.scheduledAt,
      viewCount: 0,
      bannerMediaId: body.bannerMediaId || null,
      // 가짜 업로드는 파일 주소가 없다
      bannerUrl: null,
    };
    noticesOf(shopUuid).unshift(created);
    return { ...mockOk(structuredClone(created)), status: 201 };
  },

  async updateNotice({ shopUuid }, noticeUuid, body) {
    const list = noticesOf(shopUuid);
    const index = list.findIndex((item) => item.noticeUuid === noticeUuid);
    if (index < 0) return notFound();
    const prev = list[index];
    const next: ShopNotice = {
      ...prev,
      noticeTitle: body.noticeTitle,
      noticeContent: body.noticeContent,
      isPinned: body.isPinned,
      noticeCategory: body.noticeCategory,
      isVisible: body.isVisible,
      scheduledAt: body.scheduledAt,
      publishedAt: prev.publishedAt ?? (body.scheduledAt ? null : new Date().toISOString()),
      updatedAt: new Date().toISOString(),
    };
    // 배너: 빈 문자열 = 지우기, UUID = 바꾸기, 안 보내면 그대로
    if (body.bannerMediaId !== undefined) {
      next.bannerMediaId = body.bannerMediaId === CLEAR_NOTICE_BANNER ? null : body.bannerMediaId;
      next.bannerUrl = null;
    }
    list[index] = next;
    return mockOk(structuredClone(next));
  },

  async deleteNotice({ shopUuid }, noticeUuid) {
    const list = noticesOf(shopUuid);
    const index = list.findIndex((item) => item.noticeUuid === noticeUuid);
    if (index < 0) return notFound();
    list.splice(index, 1);
    return mockOk(null);
  },

  async getNotice({ shopUuid }, noticeUuid) {
    const notice = noticesOf(shopUuid).find((item) => item.noticeUuid === noticeUuid);
    return notice ? mockOk(structuredClone(notice)) : notFound();
  },
};
