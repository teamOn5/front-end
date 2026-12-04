import { mockBroadcastHub } from "./liveData";
import { mockOk } from "@/service/mockOk";

import type { LivePort } from "./livePort";

export const liveMock: LivePort = {
  async getBroadcastHubStatus() {
    return mockOk(mockBroadcastHub);
  },
};
