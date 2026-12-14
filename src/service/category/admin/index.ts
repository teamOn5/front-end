import { readsFallback } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";

import { adminCategoryApi } from "./adminCategoryApi";
import { adminCategoryMock } from "./adminCategoryMock";
import type { AdminCategoryPort } from "./adminCategoryPort";

export function adminCategoryService(): AdminCategoryPort {
  return apiMode() === "api"
    ? readsFallback(adminCategoryApi, adminCategoryMock)
    : adminCategoryMock;
}
