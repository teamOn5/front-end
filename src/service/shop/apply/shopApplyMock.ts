import { mockOk } from "@/service/mockOk";
import { mockMyShops } from "@/service/shop/shopData";
import { SHOP_LIMITS } from "@/service/shop/shopPort";
import type { ApiResponse } from "@/types/response/apiResponse";

import {
  INVITATION_CODE_PATTERN,
  mockInvitation,
  mockShopCategoryOptions,
  mockTakenShopUrls,
} from "./shopApplyData";
import type { ShopApplyPort } from "./shopApplyPort";

function fail<T>(status: number, message: string): ApiResponse<T> {
  return { status, code: `SHOP${status}`, message, data: null, errors: null };
}

const count = (role: "OWNER" | "STAFF") => mockMyShops.filter((shop) => shop.role === role).length;

/** 가짜 모드. 신청·참여해도 가짜 목록(mockMyShops)은 바뀌지 않는다 (새로고침하면 그대로) */
export const shopApplyMock: ShopApplyPort = {
  async getCategoryOptions() {
    return mockOk(mockShopCategoryOptions);
  },

  async checkUrlAvailability(shopUrl) {
    const taken =
      mockTakenShopUrls.includes(shopUrl) || mockMyShops.some((shop) => shop.shopUrl === shopUrl);
    return mockOk({ shopUrl, available: !taken });
  },

  async applyShop(request) {
    if (count("OWNER") >= SHOP_LIMITS.maxOwnedShops) {
      return fail(409, `오너로 운영할 수 있는 쇼핑몰은 최대 ${SHOP_LIMITS.maxOwnedShops}개예요.`);
    }
    if (mockTakenShopUrls.includes(request.shopUrl)) {
      return fail(409, "이미 사용 중인 쇼핑몰 URL이에요.");
    }
    return mockOk({ shopUuid: request.shopUrl, shopName: request.shopName, shopStatus: "PENDING" });
  },

  async acceptInvitation(invitationCode) {
    if (!INVITATION_CODE_PATTERN.test(invitationCode)) {
      return fail(404, "초대코드를 찾을 수 없어요. 코드를 다시 확인해 주세요.");
    }
    const joined = mockInvitation.joinedCodes[invitationCode];
    if (joined) return fail(409, `이미 참여 중인 쇼핑몰이에요. (${joined})`);
    if (invitationCode === mockInvitation.fullCode) {
      return fail(409, `이 쇼핑몰은 구성원이 가득 찼어요. (최대 ${SHOP_LIMITS.maxMembers}명)`);
    }
    if (count("STAFF") >= SHOP_LIMITS.maxStaffShops) {
      return fail(409, `직원으로 참여할 수 있는 쇼핑몰은 최대 ${SHOP_LIMITS.maxStaffShops}개예요.`);
    }
    return mockOk(mockInvitation.joinedShop);
  },
};
