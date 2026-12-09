import { adminLiveMock } from "./adminLiveMock";
import type { AdminLivePort } from "./adminLivePort";

/**
 * 관리자 라이브 모니터링 API 는 아직 없다 (경로 미정).
 * API 가 정해지면 adminLiveApi.ts 를 만들고 apiMode() 로 고른다. 그 전까지는 API_MODE=api 여도 가짜 데이터.
 */
export function adminLiveService(): AdminLivePort {
  return adminLiveMock;
}
