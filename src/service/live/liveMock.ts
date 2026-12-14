import { mockOk } from "@/service/mockOk";

import { mockBroadcastHub, mockPopularLives } from "./liveData";
import type { LivePort } from "./livePort";

export const liveMock: LivePort = {
  async getPopularLives() {
    return mockOk(mockPopularLives);
  },
  async getBroadcastHubStatus() {
    return mockOk(mockBroadcastHub);
  },
};
