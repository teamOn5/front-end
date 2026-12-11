import { apiMode } from "@/lib/apiMode";
import { unsupportedPort } from "@/service/unsupported";

import { productMediaMock } from "./productMediaMock";
import type { ProductMediaPort } from "./productMediaPort";

/** 백엔드에 API 가 없다. API_MODE=api 에서는 가짜 데이터를 섞지 않는다 */
export function productMediaService(): ProductMediaPort {
  return apiMode() === "api"
    ? unsupportedPort<ProductMediaPort>("상품 이미지 업로드는 아직 서버가 없어요.")
    : productMediaMock;
}
