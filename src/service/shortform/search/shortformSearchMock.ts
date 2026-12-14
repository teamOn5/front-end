import { mockOk } from "@/service/mockOk";
import { mockSearch } from "@/service/search/searchMockUtils";

import { mockShortformSearchData, shortformSearchText } from "./shortformSearchData";
import type { ShortformSearchPort } from "./shortformSearchPort";

export const shortformSearchMock: ShortformSearchPort = {
  async search(request) {
    return mockOk(mockSearch(mockShortformSearchData, shortformSearchText, request));
  },
};
