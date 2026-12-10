import { apiMode } from "@/lib/apiMode";

import { adminLiveApi } from "./adminLiveApi";
import { adminLiveMock } from "./adminLiveMock";
import type { AdminLivePort } from "./adminLivePort";

export function adminLiveService(): AdminLivePort {
  return apiMode() === "api" ? adminLiveApi : adminLiveMock;
}
