import type { ApiResponse } from "@/types/response/apiResponse";
import type { PageResult } from "@/types/response/pageResult";

/**
 * 스토어 공지사항 등록 및 관리 (오너·직원 공통)
 * shop-service SellerShopNoticeController (명세 SHOP-17~21)
 * - SHOP-17 GET    /api/v1/seller/shop/{shop_uuid}/notices?page=&size=
 * - SHOP-18 POST   /api/v1/seller/shop/{shop_uuid}/notices
 * - SHOP-19 GET    /api/v1/seller/shop/{shop_uuid}/notices/{notice_uuid}
 * - SHOP-20 PATCH  /api/v1/seller/shop/{shop_uuid}/notices/{notice_uuid}
 * - SHOP-21 DELETE /api/v1/seller/shop/{shop_uuid}/notices/{notice_uuid}
 *
 * 백엔드에 지금 있는 필드: noticeTitle, noticeContent, isPinned, publishedAt, createdAt, updatedAt
 * (프론트 먼저) 디자인에만 있는 필드: noticeCategory, isVisible, scheduledAt, viewCount, bannerMediaId/bannerUrl
 *  → 요청에 같이 보낸다 (백엔드가 아직 안 받으면 무시된다). 응답에 없으면 기본값으로 채운다.
 *  → 배너 이미지는 공통 미디어 업로드(shop-service, purpose SHOP_NOTICE_BANNER)로 올리고 bannerMediaId 만 보낸다.
 */

export type NoticeCategory = "DELIVERY" | "EVENT" | "PRODUCT" | "SYSTEM" | "GENERAL";

export const NOTICE_CATEGORIES: { value: NoticeCategory; label: string; short: string }[] = [
  { value: "DELIVERY", label: "배송안내 (기본)", short: "배송안내" },
  { value: "EVENT", label: "이벤트/프로모션", short: "이벤트" },
  { value: "PRODUCT", label: "상품/입고", short: "상품" },
  { value: "SYSTEM", label: "시스템 점검", short: "시스템" },
  { value: "GENERAL", label: "일반공지", short: "일반" },
];

export function noticeCategoryShort(category: NoticeCategory) {
  return NOTICE_CATEGORIES.find((item) => item.value === category)?.short ?? "일반";
}

export const NOTICE_LIMITS = {
  /** 디자인 기준 (백엔드는 200자) */
  titleMax: 80,
  contentMax: 5000,
} as const;

/** PATCH 에서 배너를 지울 때 보내는 값 */
export const CLEAR_NOTICE_BANNER = "";

export type ShopNotice = {
  noticeUuid: string;
  noticeTitle: string;
  noticeContent: string;
  isPinned: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  // (프론트 먼저)
  noticeCategory: NoticeCategory;
  /** 노출 스위치 */
  isVisible: boolean;
  /** 예약 게시 시각. 즉시 게시면 null */
  scheduledAt: string | null;
  viewCount: number;
  bannerMediaId: string | null;
  bannerUrl: string | null;
};

export type ShopNoticeBody = {
  noticeTitle: string;
  noticeContent: string;
  isPinned: boolean;
  noticeCategory: NoticeCategory;
  isVisible: boolean;
  scheduledAt: string | null;
  /** 새로 올렸으면 UUID, 지우면 "", 그대로면 보내지 않는다 */
  bannerMediaId?: string;
};

export type ShopNoticeRequest = {
  shopUuid: string;
  accessToken: string | null;
};

export interface ShopNoticePort {
  getNotices(
    request: ShopNoticeRequest,
    page: number,
    size: number
  ): Promise<ApiResponse<PageResult<ShopNotice>>>;
  createNotice(request: ShopNoticeRequest, body: ShopNoticeBody): Promise<ApiResponse<ShopNotice>>;
  updateNotice(
    request: ShopNoticeRequest,
    noticeUuid: string,
    body: ShopNoticeBody
  ): Promise<ApiResponse<ShopNotice>>;
  deleteNotice(request: ShopNoticeRequest, noticeUuid: string): Promise<ApiResponse<null>>;
  getNotice(request: ShopNoticeRequest, noticeUuid: string): Promise<ApiResponse<ShopNotice>>;
}
