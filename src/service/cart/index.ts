import { cartMock } from "./cartMock";
import type { CartPort } from "./cartPort";

/** API_MODE 에 맞는 구현. 진짜 구현(cartApi.ts)이 생기면 apiMode() 로 고른다. */
export function cartService(): CartPort {
  return cartMock;
}
