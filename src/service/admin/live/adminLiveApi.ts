import { gatewayClient } from "@/service/gatewayClient";
import { LIVE_CATEGORIES } from "@/service/live/list/liveListPort";
import type { PageResult } from "@/types/response/pageResult";

import type { AdminLivePort, AdminLiveStatus } from "./adminLivePort";

/** live-service LiveItemResponse 중 모니터링에 쓰는 값 */
type LiveItemResponse = {
  liveId: string;
  title: string;
  thumbnailUrl: string | null;
  category: string | null;
  status: AdminLiveStatus;
  startedAt: string | null;
  viewerCount: number | null;
  shop: { name: string } | null;
};

const PAGE_SIZE = 24;

export const adminLiveApi: AdminLivePort = {
  /** GET /api/v1/lives?status=LIVE (누구나 볼 수 있는 목록. 관리자 전용 API 가 아니다) */
  async getMonitor(page = 0) {
    const response = await gatewayClient.get<{ page: PageResult<LiveItemResponse> }>(
      "/api/v1/lives",
      { params: { status: "LIVE", sort: "LATEST", page, size: PAGE_SIZE } }
    );
    if (!response.data) return { ...response, data: null };
    const result = response.data.page;
    return {
      ...response,
      data: {
        streams: result.content.map((live) => ({
          liveId: live.liveId,
          title: live.title,
          shopName: live.shop?.name ?? "-",
          thumbnailUrl: live.thumbnailUrl,
          category:
            LIVE_CATEGORIES.find((item) => item.code === live.category)?.label ??
            live.category ??
            "-",
          status: live.status,
          startedAt: live.startedAt ?? "",
          viewerCount: live.viewerCount ?? 0,
          bitrateMbps: null,
          health: null,
          reportCount: 0,
        })),
        reports: [],
        bandwidthGbps: null,
        serverAvailability: null,
        moderation: false,
        paging: {
          page: result.page,
          totalPages: result.totalPages,
          totalElements: result.totalElements,
        },
      },
    };
  },
};
