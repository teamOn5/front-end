import { apiMode } from "@/lib/apiMode";
import { unsupported } from "@/service/unsupported";

import { adminSettlementMock } from "./adminSettlementMock";
import type { AdminSettlementPort } from "./adminSettlementPort";

/** 정산 API 는 백엔드에 없다 */
const adminSettlementApi: AdminSettlementPort = {
  getSettlements: async () => unsupported("정산 감사는 아직 지원하지 않아요."),
};

export function adminSettlementService(): AdminSettlementPort {
  return apiMode() === "api" ? adminSettlementApi : adminSettlementMock;
}
