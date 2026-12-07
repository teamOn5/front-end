import type { ApiResponse } from "@/types/response/apiResponse";

/** 사이드바 아래 BROADCAST HUB 카드 상태 */
export type BroadcastHubStatus = {
  version: string;
  online: boolean;
};

/**
 * 홈 "인기 실시간 라이브" 카드 한 장.
 * 이미지는 백엔드 응답의 URL 을 그대로 쓴다 (미디어 업로드 방식 참고).
 * (임시) 실제 목록 응답 필드가 정해지면 이름을 맞춘다.
 */
export type PopularLive = {
  liveId: string;
  shopName: string;
  title: string;
  description: string;
  thumbnailUrl: string | null;
  viewerCount: number;
  productCount: number;
  /** 실시간 랭킹 (1 부터) */
  rank: number;
  /** 오른쪽 목록 카드의 작은 표시. 예: "신규 입점" */
  tag: string;
  /** 메인 카드의 혜택 문구. 예: "단독 추가 10% 쿠폰" */
  benefit: string;
};

/**
 * live-service.
 * - 인기 라이브: GET /api/v1/lives (status=LIVE). 지금은 가짜 데이터.
 * - (임시) BROADCAST HUB 상태 API 는 목록에 없다. 정해지면 경로를 맞춘다.
 */
export interface LivePort {
  getPopularLives(): Promise<ApiResponse<PopularLive[]>>;
  getBroadcastHubStatus(): Promise<ApiResponse<BroadcastHubStatus>>;
}
