import { mockOk } from "@/service/mockOk";

import { seedShopProducts } from "./shopProductData";
import type { ShopProductPort } from "./shopProductPort";

/** (임시) 가짜 데이터만. product-service 에 쇼핑몰별 목록 API 가 생기면 shopProductApi.ts 를 붙인다 */
const shopProductMock: ShopProductPort = {
  async getProducts() {
    return mockOk(seedShopProducts(Date.now()));
  },
};

export function shopProductService(): ShopProductPort {
  return shopProductMock;
}
