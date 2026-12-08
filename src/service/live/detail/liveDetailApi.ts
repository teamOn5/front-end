import { gatewayClient } from "@/service/gatewayClient";
import type { PageResult } from "@/types/response/pageResult";

import type { LiveDetail, LiveDetailPort, LiveViewer, UpcomingLive } from "./liveDetailPort";

function auth({ accessToken }: LiveViewer) {
  return { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined };
}

/** LIVE-18 응답 중 쓰는 필드 (LiveListResponse.page.content[]) */
type LiveItemResponse = {
  liveId: string;
  title: string;
  thumbnailUrl: string | null;
  scheduledStartAt: string | null;
  shop: { shopId: string; name: string; logoUrl: string | null } | null;
  couponBenefit: { maxDiscountAmount: number } | null;
  isReserved: boolean;
};

type LiveListResponse = { page: PageResult<LiveItemResponse> };

/** 진짜 live-service (LIVE-18, LIVE-19). 응답 모양은 백엔드 DTO 그대로 쓴다 */
export const liveDetailApi: LiveDetailPort = {
  getDetail(viewer, liveId) {
    return gatewayClient.get<LiveDetail>(`/api/v1/lives/${encodeURIComponent(liveId)}`, {
      ...auth(viewer),
      // 시청자 수·상태가 계속 바뀌므로 캐시하지 않는다
      timeout: 8000,
    });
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
