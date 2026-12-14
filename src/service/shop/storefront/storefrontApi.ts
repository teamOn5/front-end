import { readShopViewer } from "@/lib/shop/shopViewer";
import { gatewayClient } from "@/service/gatewayClient";
import { publicShopLives } from "@/service/live/search/liveShopName";
import { shopProductApi } from "@/service/product/shop/shopProductApi";
import { mockOk } from "@/service/mockOk";
import type { NoticeCategory } from "@/service/shop/notice/shopNoticePort";
import { rememberShops, seenShop } from "@/service/shop/seenShops";
import { readMockExtras } from "@/service/shop/settings/shopSettingsMock";
import type { ShopBusinessInfo } from "@/service/shop/settings/shopSettingsPort";
import type { ApiResponse } from "@/types/response/apiResponse";
import type { PageResult } from "@/types/response/pageResult";

import { publicBusinessInfo, storefrontInfoFrom } from "./storefrontData";
import type { StorefrontNotice, StorefrontPort, StorefrontShop } from "./storefrontPort";

/** shop-service 목록 응답 (Spring PagedModel) */
type PagedModel<T> = {
  content: T[];
  page: { size: number; number: number; totalElements: number; totalPages: number };
};

/** shop-service ShopResponse (logoUrl · bannerUrl 포함. 별점은 아직 없다) */
type ShopResponse = Omit<StorefrontShop, "subscriberCount" | "productCount" | "rating"> &
  Partial<Pick<StorefrontShop, "rating">>;

/** shop/list ShopListReadResponse 중 화면에 쓰는 값 */
type ShopListReadResponse = {
  productCount: number | null;
  subscriberCount: number | null;
};

/** SHOP-12 ShopNoticeResponse (분류·조회수는 프론트 먼저) */
type NoticeResponse = {
  noticeUuid: string;
  noticeTitle: string;
  noticeContent: string;
  isPinned: boolean | null;
  publishedAt: string | null;
  createdAt: string;
  noticeCategory?: NoticeCategory;
  viewCount?: number;
};

function base(shopUuid: string) {
  return `/api/v1/shop/${encodeURIComponent(shopUuid)}`;
}

/**
 * 게이트웨이는 /api/v1/shop/** 를 로그인한 사람에게만 열어 준다.
 * 비회원은 누구나 볼 수 있는 라이브 · 상품 목록으로 스토어를 보여 준다 (guestShop).
 */
async function auth() {
  const viewer = await readShopViewer();
  return viewer?.accessToken ? { Authorization: `Bearer ${viewer.accessToken}` } : undefined;
}

/** 비회원용 스토어 상단: 공개 목록에 있는 값만 채운다. 둘 다 없는 쇼핑몰은 404 */
async function guestShop(shopUuid: string): Promise<ApiResponse<StorefrontShop>> {
  const [lives, products] = await Promise.all([
    publicShopLives((shop) => shop.shopId === shopUuid),
    shopProductApi.getProducts(shopUuid),
  ]);
  const live = lives[0]?.shop;
  const known = seenShop(shopUuid);
  const productCount = products.data?.length ?? 0;
  if (!live && !known && productCount === 0) {
    return {
      status: 404,
      code: "SHOP404",
      message: "쇼핑몰을 찾을 수 없어요.",
      data: null,
      errors: null,
    };
  }
  return mockOk({
    shopUuid,
    shopName: live?.name ?? known?.shopName ?? "쇼핑몰",
    shopDescription: known?.shopDescription ?? null,
    shopUrl: null,
    shopStatus: "ACTIVE",
    customerServicePhone: null,
    customerServiceEmail: null,
    shopAddress: null,
    logoUrl: live?.logoUrl ?? null,
    bannerUrl: null,
    createdAt: null,
    subscriberCount: known?.subscriberCount ?? null,
    productCount,
    rating: null,
  });
}

function toNotice(notice: NoticeResponse): StorefrontNotice {
  return {
    noticeUuid: notice.noticeUuid,
    noticeTitle: notice.noticeTitle,
    noticeContent: notice.noticeContent,
    isPinned: Boolean(notice.isPinned),
    publishedAt: notice.publishedAt,
    createdAt: notice.createdAt,
    noticeCategory: notice.noticeCategory ?? "GENERAL",
    viewCount: notice.viewCount ?? 0,
  };
}

/** 진짜 shop-service 사용자 조회 API (게이트웨이 정책상 로그인 토큰이 필요하다) */
export const storefrontApi: StorefrontPort = {
  async getShop(shopUuid) {
    const headers = await auth();
    if (!headers) return guestShop(shopUuid);
    const [shop, listRead] = await Promise.all([
      gatewayClient.get<ShopResponse>(base(shopUuid), { headers }),
      gatewayClient.get<ShopListReadResponse>(`/api/v1/shop/list/${encodeURIComponent(shopUuid)}`, {
        headers,
      }),
    ]);
    if (!shop.data) return { ...shop, data: null };
    const counts = listRead.data;
    rememberShops([{ ...shop.data, subscriberCount: counts?.subscriberCount }]);
    return {
      ...shop,
      data: {
        ...shop.data,
        subscriberCount: counts?.subscriberCount ?? 0,
        productCount: counts?.productCount ?? 0,
        rating: shop.data.rating ?? null,
      },
    };
  },

  async getNotices(shopUuid, page, size) {
    const headers = await auth();
    if (!headers)
      return mockOk({ content: [], page, size, totalElements: 0, totalPages: 0, hasNext: false });
    const response = await gatewayClient.get<PagedModel<NoticeResponse>>(
      `${base(shopUuid)}/notices?page=${page}&size=${size}`,
      { headers }
    );
    const paged = response.data;
    const data: PageResult<StorefrontNotice> | null = paged
      ? {
          content: paged.content.map(toNotice),
          page: paged.page.number,
          size: paged.page.size,
          totalElements: paged.page.totalElements,
          totalPages: paged.page.totalPages,
          hasNext: paged.page.number < paged.page.totalPages - 1,
        }
      : null;
    return { ...response, data } satisfies ApiResponse<PageResult<StorefrontNotice>>;
  },

  async getNotice(shopUuid, noticeUuid) {
    const response = await gatewayClient.get<NoticeResponse>(
      `${base(shopUuid)}/notices/${encodeURIComponent(noticeUuid)}`,
      { headers: await auth() }
    );
    return { ...response, data: response.data ? toNotice(response.data) : null };
  },

  /**
   * 사업자 정보: GET /api/v1/shop/{shopUuid}/business-info (공개 항목만). 없으면(404) null.
   * 배송·반품·운영 시간: 백엔드에 없어서 스튜디오 설정과 같은 임시 저장소(extras)를 읽는다.
   */
  async getInfo(shopUuid) {
    const business = await gatewayClient.get<ShopBusinessInfo>(`${base(shopUuid)}/business-info`, {
      headers: await auth(),
    });
    return {
      status: 200,
      code: "SUCCESS",
      message: "",
      data: storefrontInfoFrom(readMockExtras(shopUuid), publicBusinessInfo(business.data)),
      errors: null,
    };
  },
};
