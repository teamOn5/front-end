import { adminSettlementMock } from "./adminSettlementMock";
import type { AdminSettlementPort } from "./adminSettlementPort";

/**
 * 정산 API 는 없다 (화면만 만든다). 정산 API 가 생기면 adminSettlementApi.ts 를 만들고 apiMode() 로 고른다.
 */
export function adminSettlementService(): AdminSettlementPort {
  return adminSettlementMock;
}
