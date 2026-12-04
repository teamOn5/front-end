import { mockBroadcastHub } from "@/mocks/broadcastHub";
import { mockOk } from "@/mocks/apiResponse";

import type { LivePort } from "./livePort";

export const liveMock: LivePort = {
  async getBroadcastHubStatus() {
    return mockOk(mockBroadcastHub);
  },
};
