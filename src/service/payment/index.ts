import { apiMode } from "@/lib/apiMode";

import { paymentApi } from "./paymentApi";
import { paymentMock } from "./paymentMock";
import type { PaymentPort } from "./paymentPort";

export function paymentService(): PaymentPort {
  return apiMode() === "api" ? paymentApi : paymentMock;
}
