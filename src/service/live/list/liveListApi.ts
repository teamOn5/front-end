import { gatewayClient } from "@/service/gatewayClient";
import { signedLogos } from "@/service/shop/shopImages";
import type { PageResult } from "@/types/response/pageResult";

import type { LiveListItem, LiveListPort, LiveListStatus, LiveStatusCounts } from "./liveListPort";

/** live-service LiveController GET /api/v1/lives → LiveListResponse */
type LiveItemResponse = {
  liveId: string;
  title: string;
  thumbnailUrl: string | null;
  category: string | null;
  status: "CREATED" | "READY" | "RUNNING" | "PAUSED" | "TERMINATED" | "CANCELED";
  scheduledStartAt: string | null;
  startedAt: string | null;
  viewerCount: number | null;
  shop: { shopId: string; name: string; logoUrl: string | null } | null;
  hashtags: string[] | null;
  productCount: number;
  productThumbnails: string[] | null;
  couponBenefit: { maxDiscountAmount: number } | null;
  isReserved: boolean;
};

type LiveListResponse = { page: PageResult<LiveItemResponse>; statusCounts: LiveStatusCounts };

function toStatus(status: LiveItemResponse["status"]): LiveListStatus {
  if (status === "RUNNING" || status === "PAUSED") return "LIVE";
  if (status === "CREATED" || status === "READY") return "WAITING";
  return "ENDED";
}

function toItem(live: LiveItemResponse): LiveListItem {
  return {
    liveId: live.liveId,
    title: live.title,
    thumbnailUrl: live.thumbnailUrl,
    category: live.category,
    status: toStatus(live.status),
    scheduledStartAt: live.scheduledStartAt,
    startedAt: live.startedAt,
    viewerCount: live.viewerCount,
    shopId: live.shop?.shopId ?? null,
    shopName: live.shop?.name ?? "",
    shopLogoUrl: live.shop?.logoUrl ?? null,
    hashtags: live.hashtags ?? [],
    productCount: live.productCount,
    productThumbnails: live.productThumbnails ?? [],
    maxCouponDiscount: live.couponBenefit?.maxDiscountAmount ?? null,
    reserved: live.isReserved,
  };
}

export const liveListApi: LiveListPort = {
  async getLives(viewer, { scope, status, category, keyword, sort, page, size }) {
    const params = {
      scope: scope === "RESERVED" ? "RESERVED" : "ALL",
      status,
      category,
      keyword: keyword.slice(0, 20),
      // (임시) live-service LiveSort 는 LATEST · SCHEDULED 뿐이라 인기순은 최신순으로 받아
      // 그 페이지 안에서만 시청자 수 순으로 다시 줄 세운다. 백엔드에 POPULAR 가 생기면 sort 를 그대로 보낸다.
      sort: "LATEST",
      page,
      size: Math.min(size, 50),
    };
    const response = await gatewayClient.get<LiveListResponse>("/api/v1/lives", {
      params,
      headers: viewer?.accessToken ? { Authorization: `Bearer ${viewer.accessToken}` } : undefined,
    });
    if (!response.data) return { ...response, data: null };
    const items = response.data.page.content.map(toItem);
    const logo = await signedLogos(
      items.map((item) => ({ shopUuid: item.shopId ?? "", logoUrl: item.shopLogoUrl })),
      viewer?.accessToken
    );
    const content = items.map((item) => ({
      ...item,
      shopLogoUrl: logo(item.shopId ?? "", item.shopLogoUrl),
    }));
    if (sort === "POPULAR") {
      content.sort((a, b) => (b.viewerCount ?? 0) - (a.viewerCount ?? 0));
    }
    return {
      ...response,
      data: {
        page: { ...response.data.page, content },
        statusCounts: response.data.statusCounts,
      },
    };
  },
};
