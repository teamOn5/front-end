import { mockOk } from "@/service/mockOk";
import { mockSearch } from "@/service/search/searchMockUtils";

import { mockShopSearchData, shopSearchText } from "./shopSearchData";
import type { ShopSearchPort } from "./shopSearchPort";

export const shopSearchMock: ShopSearchPort = {
  async search(request) {
    return mockOk(mockSearch(mockShopSearchData, shopSearchText, request));
  },
};
