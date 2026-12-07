import { apiMode } from "@/lib/apiMode";

import { productManageApi } from "./productManageApi";
import { productManageMock } from "./productManageMock";
import type { ProductManagePort } from "./productManagePort";

/**
 * product-service 에 판매자 상품 API 가 생기면 true 로 바꾼다.
 * 그 전까지는 API_MODE=api 여도 가짜 데이터를 쓴다.
 */
const PRODUCT_MANAGE_API_READY = false;

export function productManageService(): ProductManagePort {
  return apiMode() === "api" && PRODUCT_MANAGE_API_READY ? productManageApi : productManageMock;
}
