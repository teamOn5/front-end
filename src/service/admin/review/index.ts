import { apiMode } from "@/lib/apiMode";
import { unsupported } from "@/service/unsupported";

import { shopReviewMock } from "./shopReviewMock";
import type { ShopReviewPort } from "./shopReviewPort";

/** 관리자 입점 심사(승인·반려) API 는 백엔드에 없다 */
const shopReviewApi: ShopReviewPort = {
  getQueue: async () => unsupported("입점 심사 목록·승인·반려는 아직 지원하지 않아요."),
  getApplication: async () => unsupported("입점 심사 상세는 아직 지원하지 않아요."),
};

export function shopReviewService(): ShopReviewPort {
  return apiMode() === "api" ? shopReviewApi : shopReviewMock;
}
