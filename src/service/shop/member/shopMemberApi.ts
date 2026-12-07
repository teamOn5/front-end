import { gatewayClient } from "@/service/gatewayClient";
import type { ShopRole } from "@/service/shop/shopPort";
import type { ApiResponse } from "@/types/response/apiResponse";

import type { ShopInvitationCode, ShopMember, ShopMemberPort } from "./shopMemberPort";

type SellerResponse<T> = { sellerRole: ShopRole; data: T };

function base(shopUuid: string) {
  return `/api/v1/seller/shop/${encodeURIComponent(shopUuid)}`;
}

function auth(accessToken: string | null) {
  return { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined };
}

function unwrap<T>(response: ApiResponse<SellerResponse<T>>): ApiResponse<T> {
  return { ...response, data: response.data ? response.data.data : null };
}

/** 진짜 shop-service SHOP-22~25 (명세 경로 그대로. 백엔드가 생기면 index.ts 에서 켠다) */
export const shopMemberApi: ShopMemberPort = {
  async getMembers({ shopUuid, accessToken }) {
    return unwrap(
      await gatewayClient.get<SellerResponse<ShopMember[]>>(
        `${base(shopUuid)}/members`,
        auth(accessToken)
      )
    );
  },

  async getInvitationCode({ shopUuid, accessToken }) {
    return unwrap(
      await gatewayClient.get<SellerResponse<ShopInvitationCode>>(
        `${base(shopUuid)}/invitation-code`,
        auth(accessToken)
      )
    );
  },

  async resetInvitationCode({ shopUuid, accessToken }) {
    return unwrap(
      await gatewayClient.post<SellerResponse<ShopInvitationCode>>(
        `${base(shopUuid)}/invitation-code/reset`,
        undefined,
        auth(accessToken)
      )
    );
  },

  async removeMember({ shopUuid, accessToken }, userUuid) {
    const response = await gatewayClient.delete<unknown>(
      `${base(shopUuid)}/members/${encodeURIComponent(userUuid)}`,
      auth(accessToken)
    );
    const ok = response.status >= 200 && response.status < 300;
    // 삭제는 본문이 없을 수 있다 → 성공이면 data 를 null 로 두고 상태 코드로 판단한다
    return { ...response, data: null, status: ok ? response.status : response.status || 500 };
  },
};
