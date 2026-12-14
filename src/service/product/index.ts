import { readsFallback } from "@/lib/apiFallback";
import { cacheLife, cacheTag } from "next/cache";

import { apiMode } from "@/lib/apiMode";

import { productApi } from "./productApi";
import { productMock } from "./productMock";
import type { BestsellerProduct, ProductPort } from "./productPort";

/** API_MODE 에 맞는 구현 */
export function productService(): ProductPort {
  return apiMode() === "api" ? readsFallback(productApi, productMock) : productMock;
}

/** 홈 인기 상품. 로그인과 상관없이 같으므로 잠깐 캐시한다. */
export async function getCachedBestsellers(): Promise<BestsellerProduct[]> {
  "use cache";
  cacheTag("bestsellers");
  cacheLife("minutes");

  const response = await productService().getBestsellers();
  return response.data ?? [];
}
