import { apiMode } from "@/lib/apiMode";

import { myOrderApi } from "./myOrderApi";
import { myOrderMock } from "./myOrderMock";
import type { MyOrderPort } from "./myOrderPort";

const ORDER_API_READY = true;

export function myOrderService(): MyOrderPort {
  return apiMode() === "api" && ORDER_API_READY ? myOrderApi : myOrderMock;
}
