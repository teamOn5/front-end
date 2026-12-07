import { mockOk } from "@/service/mockOk";

import { mockPopularShorts } from "./shortformData";
import type { ShortformPort } from "./shortformPort";

export const shortformMock: ShortformPort = {
  async getPopularShorts() {
    return mockOk(mockPopularShorts);
  },
};
