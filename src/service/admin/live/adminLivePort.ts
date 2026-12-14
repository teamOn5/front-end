import type { ApiResponse } from "@/types/response/apiResponse";

/** live-service 라이브 상태 중 방송 중인 것 (docs 4-7) */
export type AdminLiveStatus = "RUNNING" | "PAUSED";

export type AdminLiveStream = {
  liveId: string;
  title: string;
  shopName: string;
  thumbnailUrl: string | null;
  category: string;
  status: AdminLiveStatus;
  startedAt: string;
  viewerCount: number;
  /** 송출 품질 API 가 없으면 null */
  bitrateMbps: number | null;
  health: "GOOD" | "UNSTABLE" | null;
  /** 이 방송에 들어온 신고 수 */
  reportCount: number;
};

export type AdminLiveReport = {
  reportId: string;
  liveId: string;
  liveTitle: string;
  reason: string;
  reportedAt: string;
  count: number;
};

/** 강제 종료 사유 (종료 이유 ADMIN_FORCED 와 함께 남길 메모) */
export const FORCE_END_REASONS = [
  "음란·선정성 콘텐츠 송출",
  "허위·과장 광고",
  "타인 저작권 침해",
  "운영정책 위반 상품 판매",
  "기타 (메모에 작성)",
] as const;

export type AdminLiveMonitor = {
  streams: AdminLiveStream[];
  reports: AdminLiveReport[];
  bandwidthGbps: number | null;
  serverAvailability: number | null;
  /** false 면 경고·강제 종료·신고 API 가 없다 */
  moderation?: boolean;
  paging?: { page: number; totalPages: number; totalElements: number };
};

/**
 * 관리자 라이브 방송 모니터링.
 * 관리자용 라이브 API 는 없다 (live-service 에 종료 이유 ADMIN_FORCED 만 있음).
 * api 모드는 공개 라이브 목록(GET /api/v1/lives?status=LIVE)을 조회만 한다. 강제 종료·경고는 Mock 화면에서만.
 */
export interface AdminLivePort {
  /** page 는 0 부터 */
  getMonitor(page?: number): Promise<ApiResponse<AdminLiveMonitor>>;
}
