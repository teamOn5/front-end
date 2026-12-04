import { mockOk } from "@/mocks/apiResponse";
import { MOCK_SELLER_ACCOUNT_UUID, mockMyProfile, mockSellerProfile } from "@/mocks/user";

import type { ProfilePort } from "./profilePort";

export const profileMock: ProfilePort = {
  async getMyProfile(accountUuid) {
    const profile = accountUuid === MOCK_SELLER_ACCOUNT_UUID ? mockSellerProfile : mockMyProfile;
    return mockOk({ ...profile, accountUuid });
  },
};
