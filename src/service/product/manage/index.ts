import { withFallback } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";

import { productManageApi } from "./productManageApi";
import { productManageMock } from "./productManageMock";
import type { ProductManagePort } from "./productManagePort";

/** API_MODE=api 면 진짜 product-service 판매자 API */
export function productManageService(): ProductManagePort {
  return apiMode() === "api"
    ? withFallback(productManageApi, productManageMock)
    : productManageMock;
}
