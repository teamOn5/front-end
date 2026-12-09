import { adminConsoleMock } from "./adminConsoleMock";
import type { AdminConsolePort } from "./adminConsolePort";

/**
 * 관리자 콘솔(서버 상태·KPI·대시보드) API 는 아직 없다 (경로 미정).
 * API 가 정해지면 adminConsoleApi.ts 를 만들고 apiMode() 로 고른다. 그 전까지는 API_MODE=api 여도 가짜 데이터.
 */
export function adminConsoleService(): AdminConsolePort {
  return adminConsoleMock;
}
