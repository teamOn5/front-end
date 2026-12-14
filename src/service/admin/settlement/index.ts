import { API_FALLBACK } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";
import { mockOk } from "@/service/mockOk";

import { adminSettlementMock } from "./adminSettlementMock";
import type { AdminSettlementPort } from "./adminSettlementPort";

/** 정산 API 는 백엔드에 없다 */
const adminSettlementApi: AdminSettlementPort = {
  getSettlements: async () => mockOk([]),
};

export function adminSettlementService(): AdminSettlementPort {
  return apiMode() === "api" && !API_FALLBACK ? adminSettlementApi : adminSettlementMock;
}
