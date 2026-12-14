import { readsFallback } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";

import { productListApi } from "./productListApi";
import { productListMock } from "./productListMock";
import type { ProductListPort } from "./productListPort";

export function productListService(): ProductListPort {
  return apiMode() === "api" ? readsFallback(productListApi, productListMock) : productListMock;
}
