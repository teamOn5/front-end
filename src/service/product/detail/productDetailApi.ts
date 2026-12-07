import { gatewayClient } from "@/service/gatewayClient";

import type { ProductDetailPort, StoreProductDetail } from "./productDetailPort";

/** (임시 경로) product-service 사용자 상품 상세. 명세가 나오면 경로·필드 이름만 맞춘다 */
export const productDetailApi: ProductDetailPort = {
  getProduct(productId) {
    return gatewayClient.get<StoreProductDetail>(
      `/api/v1/products/${encodeURIComponent(productId)}`
    );
  },
};
