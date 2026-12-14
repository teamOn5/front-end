import { obsIngestUrl } from "@/config/apiuri";
import { gatewayClient } from "@/service/gatewayClient";
import { unsupported } from "@/service/unsupported";
import type { PageResult } from "@/types/response/pageResult";

import type {
  SellerLiveCreated,
  SellerLiveItem,
  SellerLivePort,
  SellerLivePreflight,
  SellerLiveRequest,
  SellerLiveStatusCounts,
} from "./sellerLivePort";
import { fetchSellerLive } from "./sellerLiveDetail";
import { updateSellerLive } from "./sellerLiveUpdate";

function auth({ accessToken }: SellerLiveRequest) {
  return { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined };
}

const id = (value: string) => encodeURIComponent(value);
const shopLives = (shopUuid: string) => `/api/v1/seller/shops/${id(shopUuid)}/lives`;

const NOTICE_UNSUPPORTED = "라이브 공지는 아직 지원하지 않아요.";

/** LIVE-10 송출 점검 응답 그대로 (미리보기 중계 라우트도 쓴다) */
export function fetchSellerPreflight(request: SellerLiveRequest, liveId: string) {
  return gatewayClient.get<SellerLivePreflight>(`/api/v1/seller/lives/${id(liveId)}/preflight`, {
    ...auth(request),
    timeout: 8000,
  });
}

/**
 * (임시) 로그인이 필요한 미리보기 주소는 프론트 서버 중계 주소로 바꾼다.
 * studio/[shopUuid]/lives/[liveId]/preview/[file]/route.ts 참고
 */
function localPreviewUrl(shopUuid: string, liveId: string, source: string | null) {
  if (!source?.includes("/preview/hls/")) return source;
  const file = source.slice(source.lastIndexOf("/") + 1);
  return `/studio/${id(shopUuid)}/lives/${id(liveId)}/preview/${file}`;
}

/** 진짜 live-service. 경로·메서드는 백엔드 Controller 그대로 */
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

  getLive: fetchSellerLive,

  createLive(request, body) {
    return gatewayClient.post<SellerLiveCreated>(shopLives(request.shopUuid), body, auth(request));
  },

  updateLive: updateSellerLive,

  cancelLive(request, liveId) {
    return gatewayClient.post<null>(
      `${shopLives(request.shopUuid)}/${id(liveId)}/cancellations`,
      {},
      auth(request)
    );
  },

  async getPreflight(request, liveId) {
    const response = await fetchSellerPreflight(request, liveId);
    if (!response.data) return response;
    const previewPlaybackUrl = localPreviewUrl(
      request.shopUuid,
      liveId,
      response.data.previewPlaybackUrl
    );
    const ingestUrl = obsIngestUrl(response.data.ingestUrl);
    return { ...response, data: { ...response.data, ingestUrl, previewPlaybackUrl } };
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
      `/api/v1/seller/shops/${id(request.shopUuid)}/lives/${id(liveId)}/chat-setting`,
      { chatEnabled },
      auth(request)
    );
  },

  async updateNotice() {
    return unsupported(NOTICE_UNSUPPORTED);
  },

  async deleteNotice() {
    return unsupported(NOTICE_UNSUPPORTED);
  },
};
