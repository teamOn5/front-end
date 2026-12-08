import { cartMock } from "./cartMock";
import type { CartPort } from "./cartPort";

/** 장바구니 백엔드 서비스가 아직 없어 가짜 구현만 쓴다. 진짜 구현(cartApi.ts)이 생기면 apiMode() 로 고른다. */
export function cartService(): CartPort {
  return cartMock;
}
