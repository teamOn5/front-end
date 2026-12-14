import { sameOriginHls } from "@/config/apiuri";
import { gatewayClient } from "@/service/gatewayClient";
import { signedLogos } from "@/service/shop/shopImages";
import { storefrontApi } from "@/service/shop/storefront/storefrontApi";
import { productDetailService } from "@/service/product/detail";
import type { ApiResponse } from "@/types/response/apiResponse";
import type { PageResult } from "@/types/response/pageResult";

import {
  isCanceled,
  type LiveDetail,
  type LiveDetailPort,
  type LiveProduct,
  type LiveViewer,
  type UpcomingLive,
} from "./liveDetailPort";

function auth({ accessToken }: LiveViewer) {
  return { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined };
}

/** LIVE-18 응답 중 쓰는 필드 (LiveListResponse.page.content[]) */
type LiveItemResponse = {
  liveId: string;
  title: string;
  thumbnailUrl: string | null;
  scheduledStartAt: string | null;
  shop: { shopId: string; name: string | null; logoUrl: string | null } | null;
  couponBenefit: { maxDiscountAmount: number } | null;
  isReserved: boolean;
};

type LiveListResponse = { page: PageResult<LiveItemResponse> };

/** GET /api/v1/lives/{liveId}/viewer-sessions/count (ViewerCountResponse) */
type ViewerCountResponse = { viewerCount: number; visitorCount: number };

/**
 * 읽기 모델에 상품 이름 · 가격이 비어 오는 라이브가 있다 (0원으로 보인다).
 * 빈 상품만 product-service 에서 다시 읽어 채운다. 못 읽으면 받은 값을 그대로 둔다.
 */
async function fillProducts(products: LiveProduct[]) {
  return Promise.all(
    (products ?? []).map(async (item) => {
      if (item.productName && item.salePrice > 0) return item;
      const { data: found } = await productDetailService().getProduct(item.productId);
      if (!found) return item;
      const option = found.options.find((entry) => entry.optionId === item.productOptionId);
      const extra = option?.extraPrice ?? 0;
      const price = found.price + extra;
      const salePrice = (found.salePrice ?? found.price) + extra;
      return {
        ...item,
        productName: found.productName,
        optionName: [option?.color, option?.size].filter(Boolean).join(" / ") || null,
        imageUrl: item.imageUrl ?? found.mainImageUrl,
        price,
        salePrice,
        discountRate: price > 0 ? Math.round(((price - salePrice) / price) * 100) : 0,
      };
    })
  );
}

/**
 * 쇼핑몰 이름은 라이브 조회용 데이터에 아직 안 채워져 null 로 올 수 있다 → shop-service 에서 읽어 채운다.
 * 못 읽으면 빈 이름으로 둔다.
 */
async function fillShop(shop: NonNullable<Extract<LiveDetail, { shop: unknown }>["shop"]>) {
  if (shop.name) return shop;
  const { data } = await storefrontApi.getShop(shop.shopId);
  return { ...shop, name: data?.shopName ?? "", logoUrl: shop.logoUrl ?? data?.logoUrl ?? null };
}

/** 상세 응답을 화면에서 쓰게 다듬는다 (회원 상세 · 판매자 상세 공통) */
export async function completeLiveDetail(
  viewer: LiveViewer,
  liveId: string,
  response: ApiResponse<LiveDetail>
): Promise<ApiResponse<LiveDetail>> {
  const detail = response.data;
  if (!detail || isCanceled(detail)) return response;

  const shop = detail.shop ? await fillShop(detail.shop) : null;
  const data = {
    ...detail,
    shop: shop
      ? {
          ...shop,
          logoUrl: (
            await signedLogos(
              [{ shopUuid: shop.shopId, logoUrl: shop.logoUrl }],
              viewer.accessToken
            )
          )(shop.shopId, shop.logoUrl),
        }
      : null,
    products: await fillProducts(detail.products),
    playbackUrl: sameOriginHls(detail.playbackUrl),
  };
  // 상세의 시청자 수는 갱신되지 않아, 방송 중에는 시청자 수 API 값을 쓴다
  if (data.status === "RUNNING" || data.status === "PAUSED") {
    const count = await gatewayClient.get<ViewerCountResponse>(
      `/api/v1/lives/${encodeURIComponent(liveId)}/viewer-sessions/count`,
      { ...auth(viewer), timeout: 8000 }
    );
    if (count.data) data.viewerCount = count.data.viewerCount;
  }
  return { ...response, data };
}

/** 진짜 live-service (LIVE-18, LIVE-19). 응답 모양은 백엔드 DTO 그대로 쓴다 */
export const liveDetailApi: LiveDetailPort = {
  async getDetail(viewer, liveId) {
    const path = `/api/v1/lives/${encodeURIComponent(liveId)}`;
    const response = await gatewayClient.get<LiveDetail>(path, {
      ...auth(viewer),
      // 시청자 수·상태가 계속 바뀌므로 캐시하지 않는다
      timeout: 8000,
    });
    return completeLiveDetail(viewer, liveId, response);
  },

  async getUpcoming(viewer, size) {
    const response = await gatewayClient.get<LiveListResponse>("/api/v1/lives", {
      ...auth(viewer),
      params: { status: "WAITING", sort: "SCHEDULED", page: 0, size },
      timeout: 8000,
    });
    if (!response.data) return { ...response, data: null };
    const data: UpcomingLive[] = response.data.page.content.map((live) => ({
      liveId: live.liveId,
      title: live.title,
      thumbnailUrl: live.thumbnailUrl,
      scheduledStartAt: live.scheduledStartAt,
      shopName: live.shop?.name ?? "",
      maxCouponDiscount: live.couponBenefit?.maxDiscountAmount ?? null,
      isReserved: live.isReserved,
    }));
    return { ...response, data };
  },
};
