import { gatewayClient } from "@/service/gatewayClient";
import type { ApiResponse } from "@/types/response/apiResponse";
import type { PageResult } from "@/types/response/pageResult";

import {
  isCanceled,
  type LiveDetail,
  type LiveDetailPort,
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

/** 상세 응답을 화면에서 쓰게 다듬는다 (회원 상세 · 판매자 상세 공통) */
export async function completeLiveDetail(
  viewer: LiveViewer,
  liveId: string,
  response: ApiResponse<LiveDetail>
): Promise<ApiResponse<LiveDetail>> {
  const detail = response.data;
  if (!detail || isCanceled(detail)) return response;

  // 쇼핑몰 이름은 읽기 모델에 아직 안 채워져 null 로 올 수 있다
  const data = {
    ...detail,
    shop: detail.shop ? { ...detail.shop, name: detail.shop.name ?? "" } : null,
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
