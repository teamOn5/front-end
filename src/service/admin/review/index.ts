import { shopReviewMock } from "./shopReviewMock";
import type { ShopReviewPort } from "./shopReviewPort";

/**
 * 관리자 입점 심사 API 는 아직 없다 (경로 미정).
 * API 가 정해지면 shopReviewApi.ts 를 만들고 아래처럼 apiMode() 로 고른다.
 *   return apiMode() === "api" ? shopReviewApi : shopReviewMock;
 * 그 전까지는 API_MODE=api 여도 가짜 데이터를 쓴다.
 */
export function shopReviewService(): ShopReviewPort {
  return shopReviewMock;
}
