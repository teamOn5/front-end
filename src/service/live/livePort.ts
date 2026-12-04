import type { ApiResponse } from "@/types/response/apiResponse";

/** 사이드바 아래 BROADCAST HUB 카드 상태 */
export type BroadcastHubStatus = {
  version: string;
  online: boolean;
};

/**
 * live-service.
 * (임시) BROADCAST HUB 상태 API 는 목록에 없다. 정해지면 경로를 맞춘다.
 */
export interface LivePort {
  getBroadcastHubStatus(): Promise<ApiResponse<BroadcastHubStatus>>;
}
