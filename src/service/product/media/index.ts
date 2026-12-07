import { apiMode } from "@/lib/apiMode";

import { productMediaApi } from "./productMediaApi";
import { productMediaMock } from "./productMediaMock";
import type { ProductMediaPort } from "./productMediaPort";

/**
 * 백엔드에 업로드 API 가 생기면 true 로 바꾼다. 그 전까지는 API_MODE=api 여도 가짜 업로드를 쓴다.
 */
const PRODUCT_MEDIA_API_READY = false;

export function productMediaService(): ProductMediaPort {
  return apiMode() === "api" && PRODUCT_MEDIA_API_READY ? productMediaApi : productMediaMock;
}
