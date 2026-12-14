import { randomInt } from "node:crypto";

import { mockOk } from "@/service/mockOk";
import { mockMyShops } from "@/service/shop/shopData";
import type { ApiResponse } from "@/types/response/apiResponse";

import { invitationPrefix, seedShopMembers } from "./shopMemberData";
import type { ShopMemberPort } from "./shopMemberPort";

/**
 * 가짜 저장소. 개발 서버가 켜져 있는 동안 재설정·삭제가 남는다.
 * 화면(라우트)마다 모듈이 따로 올라올 수 있어서 globalThis 에 하나만 둔다 (대시보드와 같은 값을 보게).
 */
const shared = globalThis as typeof globalThis & {
  __livepickShopMemberStore?: ReturnType<typeof seedShopMembers>;
};
shared.__livepickShopMemberStore ??= seedShopMembers();
const { members, codes } = shared.__livepickShopMemberStore;

function failure<T>(status: number, code: string, message: string): ApiResponse<T> {
  return { status, code, message, data: null, errors: null };
}

/** 대시보드 카드가 같은 초대코드를 보여 주도록 꺼내 쓴다 */
export function currentMockInvitationCode(shopUuid: string): string | null {
  return codes.get(shopUuid)?.invitationCode ?? null;
}

export const shopMemberMock: ShopMemberPort = {
  async getMembers({ shopUuid }) {
    const list = members.get(shopUuid);
    if (!list) return failure(404, "SHOP404", "쇼핑몰을 찾을 수 없습니다.");
    return mockOk(list.map((member) => ({ ...member })));
  },

  async getInvitationCode({ shopUuid }) {
    const code = codes.get(shopUuid);
    if (!code) return failure(404, "SHOP404", "쇼핑몰을 찾을 수 없습니다.");
    return mockOk({ ...code });
  },

  async resetInvitationCode({ shopUuid }) {
    const current = codes.get(shopUuid);
    const shop = mockMyShops.find((item) => item.shopUuid === shopUuid);
    if (!current || !shop) return failure(404, "SHOP404", "쇼핑몰을 찾을 수 없습니다.");
    let invitationCode = current.invitationCode;
    while (invitationCode === current.invitationCode) {
      invitationCode = `LIVE-${invitationPrefix(shop.shopUrl)}-${String(randomInt(0, 10000)).padStart(4, "0")}`;
    }
    const next = { ...current, invitationCode, updatedAt: new Date().toISOString() };
    codes.set(shopUuid, next);
    return mockOk({ ...next });
  },

  async removeMember({ shopUuid }, userUuid) {
    const list = members.get(shopUuid);
    if (!list) return failure(404, "SHOP404", "쇼핑몰을 찾을 수 없습니다.");
    const target = list.find((member) => member.userUuid === userUuid);
    if (!target) return failure(404, "SHOP4041", "이미 내보냈거나 없는 직원입니다.");
    if (target.adminRole === "OWNER") {
      return failure(400, "SHOP4001", "오너 계정은 삭제할 수 없습니다.");
    }
    members.set(
      shopUuid,
      list.filter((member) => member.userUuid !== userUuid)
    );
    return mockOk(null);
  },
};
