import { mockOk } from "@/mocks/apiResponse";
import { mockMyProfile } from "@/mocks/user";

import type { ProfilePort } from "./profilePort";

export const profileMock: ProfilePort = {
  async getMyProfile(accountUuid) {
    return mockOk({ ...mockMyProfile, accountUuid });
  },
};
