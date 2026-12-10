import { apiMode } from "@/lib/apiMode";

import { adminConsoleApi } from "./adminConsoleApi";
import { adminConsoleMock } from "./adminConsoleMock";
import type { AdminConsolePort } from "./adminConsolePort";

export function adminConsoleService(): AdminConsolePort {
  return apiMode() === "api" ? adminConsoleApi : adminConsoleMock;
}
