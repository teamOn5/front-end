import { gatewayClient } from "@/service/gatewayClient";
import { completeLiveDetail, liveDetailApi } from "@/service/live/detail/liveDetailApi";
import type { LiveDetail } from "@/service/live/detail/liveDetailPort";

import type { SellerLiveRequest } from "./sellerLivePort";

/**
 * 판매자 라이브 상세 GET /api/v1/seller/shops/{shopId}/lives/{liveId} (SellerLiveDetailResponse).
 * 내 쇼핑몰의 라이브가 아니면 404. 회원 상세(LIVE-19)와 달리 isReserved 가 없고,
 * 취소된 라이브도 전체 정보가 온다.
 */
export async function fetchSellerLive(request: SellerLiveRequest, liveId: string) {
  const response = await gatewayClient.get<LiveDetail>(
    `/api/v1/seller/shops/${encodeURIComponent(request.shopUuid)}/lives/${encodeURIComponent(liveId)}`,
    {
      headers: request.accessToken ? { Authorization: `Bearer ${request.accessToken}` } : undefined,
      timeout: 8000,
    }
  );
  // (임시) 새 API 가 아직 배포되지 않은 서버는 405 를 준다 → 회원 상세로 대신 읽는다. 배포되면 지운다
  if (response.status === 405) return liveDetailApi.getDetail(request, liveId);
  return completeLiveDetail(request, liveId, response);
}
