import { apiMode } from "@/lib/apiMode";

import { paymentMock } from "./paymentMock";
import { paymentWithFallback } from "./paymentWithFallback";
import type { PaymentPort } from "./paymentPort";

export function paymentService(): PaymentPort {
  return apiMode() === "api" ? paymentWithFallback : paymentMock;
}
