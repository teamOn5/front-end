import { gatewayClient } from "@/service/gatewayClient";
import type { SearchPage } from "@/service/search/searchTypes";
import type { PageResult } from "@/types/response/pageResult";

import type { LiveSearchItem, LiveSearchPort, LiveSearchStatus } from "./liveSearchPort";

/** live-service 응답 (LiveController GET /api/v1/lives → LiveListResponse) */
type LiveItemResponse = {
  liveId: string;
  title: string;
  thumbnailUrl: string | null;
  category: string;
  status: "CREATED" | "READY" | "RUNNING" | "PAUSED" | "TERMINATED" | "CANCELED";
  scheduledStartAt: string | null;
  startedAt: string | null;
  viewerCount: number | null;
  shop: { shopId: string; name: string; logoUrl: string | null } | null;
  hashtags: string[];
  productCount: number;
  productThumbnails: string[];
  couponBenefit: { maxDiscountAmount: number } | null;
  isReserved: boolean;
};

type LiveListResponse = {
  page: PageResult<LiveItemResponse>;
  statusCounts: { all: number; live: number; waiting: number; ended: number };
};

function toStatus(status: LiveItemResponse["status"]): LiveSearchStatus {
  if (status === "RUNNING" || status === "PAUSED") return "LIVE";
  if (status === "CREATED" || status === "READY") return "RESERVED";
  return "ENDED";
}

function toItem(live: LiveItemResponse): LiveSearchItem {
  return {
    liveId: live.liveId,
    title: live.title,
    thumbnailUrl: live.thumbnailUrl,
    status: toStatus(live.status),
    scheduledStartAt: live.scheduledStartAt,
    viewerCount: live.viewerCount,
    shopName: live.shop?.name ?? "",
    hashtags: live.hashtags ?? [],
    productCount: live.productCount,
    maxCouponDiscount: live.couponBenefit?.maxDiscountAmount ?? null,
    reserved: live.isReserved,
  };
}

/**
 * 진짜 live-service 검색: GET /api/v1/lives?keyword=&sort=&page=&size=
 * - keyword 는 20자까지
 * - 정렬은 LATEST / SCHEDULED 만 있다. (임시) 인기순이 없어서 인기순도 LATEST 로 부른다.
 * - 알림 예약 여부(isReserved)는 로그인 사용자(X-User-Id)일 때만 맞다. 지금은 토큰 없이 부른다.
 */
export const liveSearchApi: LiveSearchPort = {
  async search({ keyword, page, size }) {
    const response = await gatewayClient.get<LiveListResponse>("/api/v1/lives", {
      params: { keyword, sort: "LATEST", page, size },
    });
    if (!response.data) return { ...response, data: null };

    const data: SearchPage<LiveSearchItem> = {
      items: response.data.page.content.map(toItem),
      totalCount: response.data.page.totalElements,
      hasNext: response.data.page.hasNext,
    };
    return { ...response, data };
  },
};
