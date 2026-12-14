import { withFallback } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";

import { sellerOrderApi } from "./sellerOrderApi";
import { sellerOrderMock } from "./sellerOrderMock";
import type { SellerOrderPort } from "./sellerOrderPort";

export function sellerOrderService(): SellerOrderPort {
  return apiMode() === "api" ? withFallback(sellerOrderApi, sellerOrderMock) : sellerOrderMock;
}
