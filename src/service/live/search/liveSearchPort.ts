import type { SearchPage, SearchRequest } from "@/service/search/searchTypes";
import type { ApiResponse } from "@/types/response/apiResponse";

/** LIVE = 방송 중(RUNNING·PAUSED), RESERVED = 방송 예정(CREATED), ENDED = 끝남 */
export type LiveSearchStatus = "LIVE" | "RESERVED" | "ENDED";

/**
 * 라이브 검색 결과 한 개.
 * live-service GET /api/v1/lives 의 LiveItemResponse 를 화면에 맞게 옮긴 모양 (liveSearchApi.ts 참고)
 */
export type LiveSearchItem = {
  liveId: string;
  title: string;
  thumbnailUrl: string | null;
  status: LiveSearchStatus;
  /** 방송 예정 시각 (ISO). D-day 계산용 */
  scheduledStartAt: string | null;
  /** 방송 중일 때 시청자 수 */
  viewerCount: number | null;
  shopName: string;
  hashtags: string[];
  /** 검색 서버 결과만 있어서 개수를 모르면 null (화면에서 숨긴다) */
  productCount: number | null;
  /** 라이브 쿠폰 최대 할인 금액(원). 쿠폰이 없으면 null */
  maxCouponDiscount: number | null;
  /** 내가 알림 예약을 했는지 */
  reserved: boolean;
};

export interface LiveSearchPort {
  search(request: SearchRequest): Promise<ApiResponse<SearchPage<LiveSearchItem>>>;
}
