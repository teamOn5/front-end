import { gatewayClient } from "@/service/gatewayClient";
import { mockOk } from "@/service/mockOk";
import { searchLives, type SearchLiveSummary } from "@/service/search/searchServiceApi";
import type { SearchPage } from "@/service/search/searchTypes";
import type { PageResult } from "@/types/response/pageResult";

import type { LiveSearchItem, LiveSearchPort, LiveSearchStatus } from "./liveSearchPort";
import { livesByShopName } from "./liveShopName";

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
 * search-service 결과에는 시청자 수 · 상품 수 · 쿠폰 · 예약 여부가 없다.
 * live-service 목록에서 같은 라이브를 찾으면 그 값을 채우고, 못 찾으면 비워 둔다.
 */
function fromSearch(live: SearchLiveSummary, detail?: LiveSearchItem): LiveSearchItem {
  return {
    liveId: live.liveId,
    title: live.title,
    thumbnailUrl: live.thumbnailUrl,
    status: toStatus(live.status),
    scheduledStartAt: live.scheduledStartAt,
    viewerCount: detail?.viewerCount ?? null,
    shopName: live.shopName ?? "",
    hashtags: live.hashtags ?? [],
    productCount: detail?.productCount ?? null,
    maxCouponDiscount: detail?.maxCouponDiscount ?? null,
    reserved: detail?.reserved ?? false,
  };
}

/**
 * live-service 검색: GET /api/v1/lives?keyword=&sort=&page=&size=
 * - 정렬은 LATEST / SCHEDULED 만 있다. (임시) 인기순이 없어서 인기순도 LATEST 로 부른다.
 * - 알림 예약 여부(isReserved)는 로그인 사용자(X-User-Id)일 때만 맞다. 지금은 토큰 없이 부른다.
 */
async function searchLiveService(keyword: string, page: number, size: number) {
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
}

/** 진짜 검색: search-service. 검색 서버가 응답하지 않으면 live-service 검색으로 대신한다. */
export const liveSearchApi: LiveSearchPort = {
  async search({ keyword, page, size }) {
    const [found, details] = await Promise.all([
      searchLives({ keyword, page, size }),
      searchLiveService(keyword, page, size),
    ]);
    if (!found) {
      // 제목으로 하나도 없으면 쇼핑몰 이름으로 찾는다
      if (details.data?.totalCount !== 0) return details;
      const shops = await livesByShopName<LiveItemResponse>(keyword);
      return mockOk({
        items: shops.slice(page * size, (page + 1) * size).map(toItem),
        totalCount: shops.length,
        hasNext: shops.length > (page + 1) * size,
      });
    }

    const byId = new Map((details.data?.items ?? []).map((item) => [item.liveId, item]));
    return mockOk({
      items: found.content.map((live) => fromSearch(live, byId.get(live.liveId))),
      totalCount: found.totalElements,
      hasNext: found.hasNext,
    });
  },
};
