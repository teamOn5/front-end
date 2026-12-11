import { apiMode } from "@/lib/apiMode";
import { mockOk } from "@/service/mockOk";
import { unsupported } from "@/service/unsupported";

import { shopReviewMock } from "./shopReviewMock";
import type { ShopReviewPort } from "./shopReviewPort";

/** 서버 데이터의 심사 화면은 service/admin/shopApproval 을 쓴다. 여기는 대시보드의 빈 목록만 남긴다 */
const shopReviewApi: ShopReviewPort = {
  getQueue: async () => mockOk({ applications: [], processedToday: 0 }),
  getApplication: async () => unsupported("입점 심사 상세는 아직 지원하지 않아요."),
};

export function shopReviewService(): ShopReviewPort {
  return apiMode() === "api" ? shopReviewApi : shopReviewMock;
}
