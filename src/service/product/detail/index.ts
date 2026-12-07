import { apiMode } from "@/lib/apiMode";

import { productDetailApi } from "./productDetailApi";
import { productDetailMock } from "./productDetailMock";
import type { ProductDetailPort } from "./productDetailPort";

/**
 * product-service 에 상품 상세 API 가 생기면 true 로 바꾼다.
 * 재고·판매 상태가 바로 보여야 해서 캐시하지 않는다.
 */
const PRODUCT_DETAIL_API_READY = false;

export function productDetailService(): ProductDetailPort {
  return apiMode() === "api" && PRODUCT_DETAIL_API_READY ? productDetailApi : productDetailMock;
}
