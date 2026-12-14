import { readsFallback } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";

import { productDetailApi } from "./productDetailApi";
import { productDetailMock } from "./productDetailMock";
import type { ProductDetailPort } from "./productDetailPort";

/**
 * API_MODE=api 면 진짜 product-service(GET /api/v1/products/{productUuid}, 게이트웨이 경유).
 * 재고·판매 상태가 바로 보여야 해서 캐시하지 않는다.
 */
export function productDetailService(): ProductDetailPort {
  return apiMode() === "api"
    ? readsFallback(productDetailApi, productDetailMock)
    : productDetailMock;
}
