import type { LiveDetail } from "@/service/live/detail/liveDetailPort";
import { gatewayClient } from "@/service/gatewayClient";
import type { PageResult } from "@/types/response/pageResult";

import type {
  SellerLiveCreated,
  SellerLiveItem,
  SellerLivePort,
  SellerLivePreflight,
  SellerLiveRequest,
  SellerLiveStatusCounts,
} from "./sellerLivePort";

function auth({ accessToken }: SellerLiveRequest) {
  return { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined };
}

const id = (value: string) => encodeURIComponent(value);
const shopLives = (shopUuid: string) => `/api/v1/seller/shops/${id(shopUuid)}/lives`;

/** 진짜 live-service. 경로·메서드는 팀 API 목록(LIVE-xx) 그대로 */
export const sellerLiveApi: SellerLivePort = {
  getLives(request, query) {
    return gatewayClient.get<PageResult<SellerLiveItem>>(shopLives(request.shopUuid), {
      ...auth(request),
      params: {
        status: query.status.length > 0 ? query.status.join(",") : undefined,
        category: query.category,
        keyword: query.keyword.trim() || undefined,
        sort: query.sort,
        page: query.page,
        size: query.size,
      },
      timeout: 8000,
    });
  },

  getStatusCounts(request, filter) {
    return gatewayClient.get<SellerLiveStatusCounts>(
      `${shopLives(request.shopUuid)}/status-counts`,
      {
        ...auth(request),
        params: { category: filter.category, keyword: filter.keyword.trim() || undefined },
        timeout: 8000,
      }
    );
  },

  getLive(request, liveId) {
    // LIVE-19 상세. 취소된 라이브는 { liveId, status } 만 오므로 화면에서 따로 처리한다
    return gatewayClient.get<LiveDetail>(`/api/v1/lives/${id(liveId)}`, {
      ...auth(request),
      timeout: 8000,
    });
  },

  createLive(request, body) {
    return gatewayClient.post<SellerLiveCreated>(shopLives(request.shopUuid), body, auth(request));
  },

  updateLive(request, liveId, body) {
    return gatewayClient.patch<null>(`/api/v1/lives/${id(liveId)}`, body, auth(request));
  },

  cancelLive(request, liveId) {
    return gatewayClient.post<null>(`/lives/${id(liveId)}/cancellations`, {}, auth(request));
  },

  getPreflight(request, liveId) {
    return gatewayClient.get<SellerLivePreflight>(`/api/v1/seller/lives/${id(liveId)}/preflight`, {
      ...auth(request),
      timeout: 8000,
    });
  },

  startLive(request, liveId) {
    return gatewayClient.post<null>(`/api/v1/seller/lives/${id(liveId)}/start`, {}, auth(request));
  },

  terminateLive(request, liveId) {
    return gatewayClient.post<null>(
      `/api/v1/seller/lives/${id(liveId)}/broadcast-terminations`,
      {},
      auth(request)
    );
  },

  updateChatSetting(request, liveId, chatEnabled) {
    return gatewayClient.patch<null>(
      `/lives/${id(liveId)}/chat-setting`,
      { chatEnabled },
      auth(request)
    );
  },

  updateNotice(request, liveId, content) {
    return gatewayClient.patch<null>(`/lives/${id(liveId)}/notice`, { content }, auth(request));
  },

  deleteNotice(request, liveId) {
    return gatewayClient.delete<null>(`/lives/${id(liveId)}/notice`, auth(request));
  },
};
