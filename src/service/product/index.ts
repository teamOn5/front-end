import { cacheLife, cacheTag } from "next/cache";

import { productMock } from "./productMock";
import type { BestsellerProduct, ProductPort } from "./productPort";

/** API_MODE 에 맞는 구현. 진짜 구현(productApi.ts)이 생기면 apiMode() 로 고른다. */
export function productService(): ProductPort {
  return productMock;
}

/** 홈 인기 상품. 로그인과 상관없이 같으므로 잠깐 캐시한다. */
export async function getCachedBestsellers(): Promise<BestsellerProduct[]> {
  "use cache";
  cacheTag("bestsellers");
  cacheLife("minutes");

  const response = await productService().getBestsellers();
  return response.data ?? [];
}
