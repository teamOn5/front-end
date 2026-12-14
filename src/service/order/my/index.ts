import { apiMode } from "@/lib/apiMode";

import { myOrderMock } from "./myOrderMock";
import { myOrderWithFallback } from "./myOrderWithFallback";
import type { MyOrderPort } from "./myOrderPort";

/** API_MODE=api 면 order-service (구매확정·배송조회·반품은 임시 경로) */
export function myOrderService(): MyOrderPort {
  return apiMode() === "api" ? myOrderWithFallback : myOrderMock;
}
