import { gatewayClient } from "@/service/gatewayClient";
import type { ShopRole } from "@/service/shop/shopPort";
import type { ApiResponse } from "@/types/response/apiResponse";
import type { PageResult } from "@/types/response/pageResult";

import type { ShopNotice, ShopNoticeBody, ShopNoticePort } from "./shopNoticePort";

type SellerResponse<T> = { sellerRole: ShopRole; data: T };

/** shop-service 목록 응답 (Spring PagedModel) */
type PagedModel<T> = {
  content: T[];
  page: { size: number; number: number; totalElements: number; totalPages: number };
};

/** 백엔드 ShopNoticeResponse (프론트 먼저 필드는 아직 없을 수 있다) */
type NoticeResponse = Pick<
  ShopNotice,
  "noticeUuid" | "noticeTitle" | "noticeContent" | "publishedAt" | "createdAt" | "updatedAt"
> &
  Partial<Omit<ShopNotice, "noticeUuid" | "noticeTitle" | "noticeContent">> & {
    isPinned: boolean | null;
  };

function base(shopUuid: string) {
  return `/api/v1/seller/shop/${encodeURIComponent(shopUuid)}/notices`;
}

function auth(accessToken: string | null) {
  return { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined };
}

/** 응답에 없는 (프론트 먼저) 필드는 기본값으로 채운다 */
function toNotice(notice: NoticeResponse): ShopNotice {
  return {
    noticeUuid: notice.noticeUuid,
    noticeTitle: notice.noticeTitle,
    noticeContent: notice.noticeContent,
    isPinned: Boolean(notice.isPinned),
    publishedAt: notice.publishedAt,
    createdAt: notice.createdAt,
    updatedAt: notice.updatedAt,
    noticeCategory: notice.noticeCategory ?? "GENERAL",
    isVisible: notice.isVisible ?? true,
    scheduledAt: notice.scheduledAt ?? null,
    viewCount: notice.viewCount ?? 0,
    bannerMediaId: notice.bannerMediaId ?? null,
    bannerUrl: notice.bannerUrl ?? null,
  };
}

function unwrapOne(response: ApiResponse<SellerResponse<NoticeResponse>>): ApiResponse<ShopNotice> {
  const notice = response.data?.data;
  return { ...response, data: notice ? toNotice(notice) : null };
}

/** 진짜 shop-service 공지 API (SHOP-17~21) */
export const shopNoticeApi: ShopNoticePort = {
  async getNotices({ shopUuid, accessToken }, page, size) {
    const response = await gatewayClient.get<SellerResponse<PagedModel<NoticeResponse>>>(
      `${base(shopUuid)}?page=${page}&size=${size}`,
      auth(accessToken)
    );
    const paged = response.data?.data;
    const data: PageResult<ShopNotice> | null = paged
      ? {
          content: paged.content.map(toNotice),
          page: paged.page.number,
          size: paged.page.size,
          totalElements: paged.page.totalElements,
          totalPages: paged.page.totalPages,
          hasNext: paged.page.number < paged.page.totalPages - 1,
        }
      : null;
    return { ...response, data };
  },

  async createNotice({ shopUuid, accessToken }, body: ShopNoticeBody) {
    return unwrapOne(
      await gatewayClient.post<SellerResponse<NoticeResponse>>(
        base(shopUuid),
        body,
        auth(accessToken)
      )
    );
  },

  async updateNotice({ shopUuid, accessToken }, noticeUuid, body) {
    return unwrapOne(
      await gatewayClient.patch<SellerResponse<NoticeResponse>>(
        `${base(shopUuid)}/${encodeURIComponent(noticeUuid)}`,
        body,
        auth(accessToken)
      )
    );
  },

  async deleteNotice({ shopUuid, accessToken }, noticeUuid) {
    const response = await gatewayClient.delete<unknown>(
      `${base(shopUuid)}/${encodeURIComponent(noticeUuid)}`,
      auth(accessToken)
    );
    // 삭제는 data 가 null 이다 → 상태 코드로 판단한다
    return { ...response, data: null };
  },

  async getNotice({ shopUuid, accessToken }, noticeUuid) {
    return unwrapOne(
      await gatewayClient.get<SellerResponse<NoticeResponse>>(
        `${base(shopUuid)}/${encodeURIComponent(noticeUuid)}`,
        auth(accessToken)
      )
    );
  },
};
