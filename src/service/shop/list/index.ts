import { shopApiMode } from "@/lib/apiMode";

import { shopListApi } from "./shopListApi";
import { shopListMock } from "./shopListMock";
import type { ShopListPort } from "./shopListPort";

export function shopListService(): ShopListPort {
  return shopApiMode() === "api" ? shopListApi : shopListMock;
}
