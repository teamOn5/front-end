import { gatewayClient } from "@/service/gatewayClient";

import { shopApplyMock } from "./shopApplyMock";
import type {
  InvitationAcceptResult,
  ShopApplyPort,
  ShopApplyResult,
  ShopUrlAvailability,
} from "./shopApplyPort";

const auth = (accessToken: string | null) =>
  accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;

/**
 * 진짜 shop-service (주소는 API 명세 그대로)
 * - SHOP-02 POST /api/v1/seller/shops
 * - SHOP-03 GET  /api/v1/seller/shops/url-availability?shop_url=
 * - SHOP-05 POST /api/v1/seller/shops/invitations/accept
 * 아직 백엔드에 없는 API 라 응답 모양은 명세가 나오면 맞춘다.
 * 카테고리 선택지는 category-service 연동 전까지 가짜 목록.
 */
export const shopApplyApi: ShopApplyPort = {
  getCategoryOptions: () => shopApplyMock.getCategoryOptions(),

  async checkUrlAvailability(shopUrl, accessToken) {
    const response = await gatewayClient.get<ShopUrlAvailability | boolean>(
      "/api/v1/seller/shops/url-availability",
      { params: { shop_url: shopUrl }, headers: auth(accessToken) }
    );
    if (response.data === null) return { ...response, data: null };
    // 응답이 true/false 하나일 수도, { available } 일 수도 있어서 둘 다 받는다
    const available =
      typeof response.data === "boolean" ? response.data : Boolean(response.data.available);
    return { ...response, data: { shopUrl, available } };
  },

  applyShop(request, accessToken) {
    return gatewayClient.post<ShopApplyResult>("/api/v1/seller/shops", request, {
      headers: auth(accessToken),
    });
  },

  acceptInvitation(invitationCode, accessToken) {
    return gatewayClient.post<InvitationAcceptResult>(
      "/api/v1/seller/shops/invitations/accept",
      { invitationCode },
      { headers: auth(accessToken) }
    );
  },
};
