import { apiMode } from "@/lib/apiMode";

import { addressApi } from "./addressApi";
import { addressMock } from "./addressMock";
import type { AddressPort } from "./addressPort";

export function addressService(): AddressPort {
  return apiMode() === "api" ? addressApi : addressMock;
}
