import { mockOk } from "@/service/mockOk";
import { shopNoticeMock } from "@/service/shop/notice/shopNoticeMock";
import type { ShopNotice } from "@/service/shop/notice/shopNoticePort";
import { defaultShopSettingsExtras } from "@/service/shop/settings/shopSettingsData";
import { shopSettingsMock } from "@/service/shop/settings/shopSettingsMock";
import { isVisibleToUser } from "@/service/shop/shopPort";
import type { ApiResponse } from "@/types/response/apiResponse";

import {
  mockFallbackBusiness,
  mockStorefrontShop,
  publicBusinessInfo,
  storefrontFromProfile,
  storefrontInfoFrom,
} from "./storefrontData";
import type { StorefrontNotice, StorefrontPort } from "./storefrontPort";

/** 판매자가 노출로 둔 공지 중 게시된 것만 (예약 공지는 시각이 지나야 보인다) */
function isPublic(notice: ShopNotice, now: number) {
  if (!notice.isVisible) return false;
  if (notice.publishedAt) return true;
  return notice.scheduledAt !== null && Date.parse(notice.scheduledAt) <= now;
}

function toStorefrontNotice(notice: ShopNotice): StorefrontNotice {
  return {
    noticeUuid: notice.noticeUuid,
    noticeTitle: notice.noticeTitle,
    noticeContent: notice.noticeContent,
    isPinned: notice.isPinned,
    publishedAt: notice.publishedAt ?? notice.scheduledAt,
    createdAt: notice.createdAt,
    noticeCategory: notice.noticeCategory,
    viewCount: notice.viewCount,
  };
}

function notFound<T>(): ApiResponse<T> {
  return {
    status: 404,
    code: "SHOP404",
    message: "쇼핑몰을 찾을 수 없습니다.",
    data: null,
    errors: null,
  };
}

/** 스튜디오 가짜 저장소의 쇼핑몰 설정 (없으면 null) */
async function studioSettings(shopUuid: string) {
  const response = await shopSettingsMock.getSettings({ shopUuid, accessToken: null });
  return response.data;
}

/**
 * 가짜 스토어 = 스튜디오 가짜 저장소를 그대로 읽는다
 * → 스튜디오에서 쇼핑몰 정보·고객센터·배송비·공지를 바꾸면 사용자 스토어에 바로 보인다.
 *   (스튜디오 쇼핑몰: /shops/mono-archive, /shops/slow-living-room …)
 * 스튜디오에 없는 쇼핑몰(검색 결과의 가짜 쇼핑몰)은 디자인 예시 MONO ARCHIVE 로 보여 준다.
 */
export const storefrontMock: StorefrontPort = {
  async getShop(shopUuid) {
    const settings = await studioSettings(shopUuid);
    if (!settings) return mockOk(mockStorefrontShop(shopUuid));
    // 백엔드처럼 심사 대기·운영 정지는 없는 쇼핑몰로 응답
    if (!isVisibleToUser(settings.profile.shopStatus)) return notFound();
    return mockOk(storefrontFromProfile(settings.profile));
  },

  async getNotices(shopUuid, page, size) {
    const all = await shopNoticeMock.getNotices({ shopUuid, accessToken: null }, 0, 1000);
    const now = Date.now();
    const visible = (all.data?.content ?? [])
      .filter((notice) => isPublic(notice, now))
      .map(toStorefrontNotice);
    const totalPages = Math.max(1, Math.ceil(visible.length / size));
    return mockOk({
      content: visible.slice(page * size, (page + 1) * size),
      page,
      size,
      totalElements: visible.length,
      totalPages,
      hasNext: page < totalPages - 1,
    });
  },

  async getNotice(shopUuid, noticeUuid) {
    const notice = await shopNoticeMock.getNotice({ shopUuid, accessToken: null }, noticeUuid);
    if (!notice.data || !isPublic(notice.data, Date.now())) {
      return {
        ...notice,
        status: 404,
        code: "SHOP4044",
        message: "공지를 찾을 수 없습니다.",
        data: null,
      };
    }
    return mockOk(toStorefrontNotice(notice.data));
  },

  async getInfo(shopUuid) {
    const settings = await studioSettings(shopUuid);
    if (!settings) {
      return mockOk(storefrontInfoFrom(defaultShopSettingsExtras, mockFallbackBusiness));
    }
    return mockOk(storefrontInfoFrom(settings.extras, publicBusinessInfo(settings.businessInfo)));
  },
};
