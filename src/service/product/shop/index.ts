import { readsFallback } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";
import { mockOk } from "@/service/mockOk";

import { shopProductApi } from "./shopProductApi";

import { seedShopProducts } from "./shopProductData";
import type { ShopProductPort } from "./shopProductPort";

/** 가짜 데이터 (API_MODE=mock) */
const shopProductMock: ShopProductPort = {
  async getProducts() {
    return mockOk(seedShopProducts(Date.now()));
  },
};

export function shopProductService(): ShopProductPort {
  return apiMode() === "api" ? readsFallback(shopProductApi, shopProductMock) : shopProductMock;
}
