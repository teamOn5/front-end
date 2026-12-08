import { gatewayClient } from "@/service/gatewayClient";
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
    const response = await gatewayClient.get<LiveListResponse>("/api/v1/lives", {
      params: {
        scope: scope === "RESERVED" ? "RESERVED" : "ALL",
        status,
        category,
        keyword: keyword.slice(0, 20),
        sort,
        page,
        size: Math.min(size, 50),
      },
      headers: viewer?.accessToken ? { Authorization: `Bearer ${viewer.accessToken}` } : undefined,
    });
    if (!response.data) return { ...response, data: null };
    return {
      ...response,
      data: {
        page: { ...response.data.page, content: response.data.page.content.map(toItem) },
        statusCounts: response.data.statusCounts,
      },
    };
  },
};
