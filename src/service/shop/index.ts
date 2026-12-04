import { shopMock } from "./shopMock";
import type { ShopPort } from "./shopPort";

/** API_MODE 에 맞는 구현. 진짜 구현(shopApi.ts)이 생기면 apiMode() 로 고른다. */
export function shopService(): ShopPort {
  return shopMock;
}
