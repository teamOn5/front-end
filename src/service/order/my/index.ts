import { apiMode } from "@/lib/apiMode";

import { myOrderApi } from "./myOrderApi";
import { myOrderMock } from "./myOrderMock";
import type { MyOrderPort } from "./myOrderPort";

/** API_MODE=api 면 order-service (구매확정·배송조회·반품은 임시 경로) */
export function myOrderService(): MyOrderPort {
  return apiMode() === "api" ? myOrderApi : myOrderMock;
}
