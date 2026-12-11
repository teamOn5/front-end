import type { LiveCategory, LiveDetail, LiveStatus } from "@/service/live/detail/liveDetailPort";
import type { ApiResponse } from "@/types/response/apiResponse";
import type { PageResult } from "@/types/response/pageResult";

/**
 * live-service 판매자 라이브 (필드 이름은 백엔드 DTO 그대로).
 * 시간은 ISO 문자열이다. 목록(Instant)은 "…Z", 생성 응답(OffsetDateTime)은 "…+09:00".
 */

/** LIVE-09 목록 한 줄 (SellerLiveItemResponse). 썸네일은 목록 응답에 없다 */
export type SellerLiveItem = {
  liveId: string;
  title: string;
  category: LiveCategory;
  status: LiveStatus;
  createdAt: string;
  scheduledStartAt: string;
  scheduledEndAt: string;
  startedAt: string | null;
  endedAt: string | null;
  canceledAt: string | null;
  /** 예정 시각이 지나도 방송을 시작하지 않으면 자동 취소되는 시각 */
  autoCancelAt: string | null;
  hostCount: number;
  productCount: number;
  /** 첫 번째 상품 이름 (목록의 "○○ 외 n개") */
  productPreviewName: string | null;
  couponCount: number;
  /**
   * (임시) 장비 테스트(송출 점검)를 한 번이라도 통과했는지.
   * 백엔드는 LiveStream.ingestCheckedAt 으로 들고 있지만 아직 응답에 없다 → 없으면 undefined (모름).
   */
  ingestChecked?: boolean;
};

export type SellerLiveSort = "LATEST" | "SCHEDULED";

/** LIVE-09 검색 조건 (SellerLiveSearchRequest) */
export type SellerLiveQuery = {
  /** 비우면 전체. 여러 개면 쉼표로 보낸다 (예: RUNNING,PAUSED) */
  status: LiveStatus[];
  category: LiveCategory | null;
  keyword: string;
  sort: SellerLiveSort;
  page: number;
  /** 최대 50 */
  size: number;
};

/** LIVE-33 상태별 개수 (SellerLiveStatusCountResponse). live = 방송 중+일시 끊김, waiting = 생성+준비 */
export type SellerLiveStatusCounts = {
  all: number;
  live: number;
  waiting: number;
  ended: number;
  canceled: number;
};

/** LIVE-01 생성 요청 (SellerLiveCreateRequest). 이미지는 URL 이 아니라 live-service 의 mediaId */
export type SellerLiveCreateBody = {
  /** 1~20자 */
  title: string;
  /** 100자까지 */
  description: string | null;
  category: LiveCategory;
  /** OffsetDateTime (예: 2026-11-17T19:00:00+09:00). 지금보다 뒤여야 한다 */
  scheduledStartAt: string;
  scheduledEndAt: string;
  thumbnailMediaId: string;
  /** 1~5명. 닉네임 10자까지 */
  hosts: { nickname: string; profileMediaId: string | null }[];
  /** 5개까지, 각 10자까지 */
  hashtags: string[];
  /** 1~5개 (상품 옵션 단위) */
  products: { productId: string; productOptionId: string }[];
  /** 5개까지 (쇼핑몰의 라이브 쿠폰 UUID) */
  couponIds: string[];
};

/** LIVE-01 생성 응답 (SellerLiveCreateResponse) */
export type SellerLiveCreated = {
  liveId: string;
  status: LiveStatus;
  scheduledStartAt: string;
  autoCancelAt: string;
};

/**
 * (임시) LIVE-02 수정 요청. 백엔드가 아직 없어 생성 요청과 같은 모양으로 둔다.
 * 썸네일을 바꾸지 않으면 thumbnailMediaId 는 null (= 그대로 둔다).
 */
export type SellerLiveUpdateBody = Omit<SellerLiveCreateBody, "thumbnailMediaId"> & {
  thumbnailMediaId: string | null;
};

export type PreflightBlockedReason =
  "SHOP_SUSPENDED" | "BEFORE_SCHEDULED_START" | "INGEST_NOT_CONNECTED";

/** LIVE-10 송출 사전 점검 (SellerLivePreflightResponse) */
export type SellerLivePreflight = {
  liveId: string;
  status: LiveStatus;
  scheduledStartAt: string;
  /** OBS 에 넣는 스트림 키 (외부에 보이면 안 된다) */
  streamKey: string;
  /** OBS 에 넣는 송출 서버 주소 (rtmps://…) */
  ingestUrl: string;
  /** OBS 가 지금 송출 서버에 붙어 있는지 */
  ingestConnected: boolean;
  canStart: boolean;
  blockedReason: PreflightBlockedReason | null;
  /** 판매자 미리보기 HLS 주소. 방송 전에는 OBS 를 켜기 전에도 온다 (방송 뒤에는 송출 중일 때만) */
  previewPlaybackUrl: string | null;
  /**
   * (임시) 장비 테스트(송출 점검)를 한 번이라도 통과했는지.
   * 백엔드는 LiveStream.ingestCheckedAt 으로 들고 있지만 아직 응답에 없다 → 없으면 undefined (모름).
   */
  ingestChecked?: boolean;
};

/** 판매자 요청 공통 (shopUuid = live-service 의 shopId) */
export type SellerLiveRequest = { shopUuid: string; accessToken: string | null };

/**
 * live-service 판매자 API. 경로는 팀 API 목록 그대로 쓴다.
 * - LIVE-01 POST   /api/v1/seller/shops/{shopId}/lives               (완료)
 * - LIVE-02 PATCH  /api/v1/lives/{live_id}                           (임시: 백엔드 없음)
 * - LIVE-07 POST   /lives/{live_id}/cancellations                    (임시)
 * - LIVE-09 GET    /api/v1/seller/shops/{shopId}/lives               (완료)
 * - LIVE-10 GET    /api/v1/seller/lives/{liveId}/preflight           (완료)
 * - LIVE-11 POST   /api/v1/seller/lives/{liveId}/start               (완료)
 * - LIVE-12 POST   /api/v1/seller/lives/{liveId}/broadcast-terminations (진행 중)
 * - LIVE-15 PATCH  /lives/{live_id}/chat-setting                     (임시)
 * - LIVE-16 PATCH  /lives/{live_id}/notice · LIVE-17 DELETE          (임시)
 * - 상세    GET    /api/v1/seller/shops/{shopId}/lives/{liveId}      (완료: 수정 화면 · 방송 준비 · 대시보드)
 * - LIVE-33 GET    /api/v1/seller/shops/{shopId}/lives/status-counts (완료)
 */
export interface SellerLivePort {
  getLives(
    request: SellerLiveRequest,
    query: SellerLiveQuery
  ): Promise<ApiResponse<PageResult<SellerLiveItem>>>;
  getStatusCounts(
    request: SellerLiveRequest,
    filter: { category: LiveCategory | null; keyword: string }
  ): Promise<ApiResponse<SellerLiveStatusCounts>>;
  getLive(request: SellerLiveRequest, liveId: string): Promise<ApiResponse<LiveDetail>>;
  createLive(
    request: SellerLiveRequest,
    body: SellerLiveCreateBody
  ): Promise<ApiResponse<SellerLiveCreated>>;
  updateLive(
    request: SellerLiveRequest,
    liveId: string,
    body: SellerLiveUpdateBody
  ): Promise<ApiResponse<null>>;
  cancelLive(request: SellerLiveRequest, liveId: string): Promise<ApiResponse<null>>;
  getPreflight(
    request: SellerLiveRequest,
    liveId: string
  ): Promise<ApiResponse<SellerLivePreflight>>;
  startLive(request: SellerLiveRequest, liveId: string): Promise<ApiResponse<null>>;
  terminateLive(request: SellerLiveRequest, liveId: string): Promise<ApiResponse<null>>;
  updateChatSetting(
    request: SellerLiveRequest,
    liveId: string,
    chatEnabled: boolean
  ): Promise<ApiResponse<null>>;
  updateNotice(
    request: SellerLiveRequest,
    liveId: string,
    content: string
  ): Promise<ApiResponse<null>>;
  deleteNotice(request: SellerLiveRequest, liveId: string): Promise<ApiResponse<null>>;
}
