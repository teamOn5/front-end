import { apiMode } from "@/lib/apiMode";

import { cartApi } from "./cartApi";
import { cartMock } from "./cartMock";
import type { CartPort } from "./cartPort";

/** API_MODE=api 면 진짜 product-service 장바구니, 아니면 가짜 */
export function cartService(): CartPort {
  return apiMode() === "api" ? cartApi : cartMock;
}
