import { mockOk } from "@/service/mockOk";
import { mockSearch } from "@/service/search/searchMockUtils";

import { mockProductSearchData, productSearchText } from "./productSearchData";
import type { ProductSearchPort } from "./productSearchPort";

export const productSearchMock: ProductSearchPort = {
  async search(request) {
    return mockOk(mockSearch(mockProductSearchData, productSearchText, request));
  },
};
