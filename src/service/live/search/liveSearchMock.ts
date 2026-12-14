import { mockOk } from "@/service/mockOk";
import { mockSearch } from "@/service/search/searchMockUtils";

import { mockLiveSearchData } from "./liveSearchData";
import type { LiveSearchPort } from "./liveSearchPort";

export const liveSearchMock: LiveSearchPort = {
  async search(request) {
    const page = mockSearch(
      mockLiveSearchData(),
      (live) => [live.title, live.shopName, ...live.hashtags],
      request
    );
    return mockOk(page);
  },
};
