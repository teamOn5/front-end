import { readSession } from "@/lib/session";
import { categoryApi } from "@/service/category/categoryApi";
import { gatewayClient } from "@/service/gatewayClient";
import { mockOk } from "@/service/mockOk";

import type {
  InvitationAcceptResult,
  ShopApplyPort,
  ShopApplyRequest,
  ShopApplyResult,
  ShopUrlAvailability,
} from "./shopApplyPort";

const auth = (accessToken: string | null) =>
  accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;

/** shop-service ShopCreateRequest (서류 파일 이름이 화면 쪽과 다르다. 카테고리는 받지 않는다) */
function toCreateRequest(request: ShopApplyRequest) {
  const blankToNull = (value: string) => (value.trim() ? value.trim() : null);
  return {
    shopName: request.shopName.trim(),
    shopUrl: request.shopUrl.trim(),
    shopDescription: blankToNull(request.shopDescription),
    customerServicePhone: blankToNull(request.customerServicePhone),
    customerServiceEmail: blankToNull(request.customerServiceEmail),
    shopAddress: blankToNull(request.shopAddress),
    logoMediaId: request.logoMediaId,
    bannerMediaId: request.bannerMediaId,
    businessNumber: request.businessNumber.trim(),
    businessName: request.businessName.trim(),
    representativeName: request.representativeName.trim(),
    businessAddress: request.businessAddress.trim(),
    ecommerceLicenseNumber: blankToNull(request.ecommerceLicenseNumber),
    businessCertificateMediaId: request.businessLicenseMediaId,
    salesLicenseMediaId: request.ecommerceLicenseMediaId,
  };
}

/**
 * 진짜 shop-service (SellerShopsController)
 * - POST /api/v1/seller/shops                                   개설 신청 → 승인 대기(PENDING)
 * - GET  /api/v1/seller/shops/url-availability?shop_url=         URL 중복 확인 → { shopUrl, available }
 * - POST /api/v1/seller/shops/invitations/accept                 직원 초대코드 수락
 * 카테고리 선택지는 category-service (개설 신청에는 보내지 않는다).
 */
export const shopApplyApi: ShopApplyPort = {
  async getCategoryOptions() {
    const accessToken = (await readSession())?.accessToken || null;
    const response = await categoryApi.getCategories(accessToken);
    return mockOk(
      (response.data ?? []).map((item) => ({ categoryId: item.categoryId, name: item.name }))
    );
  },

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

  async applyShop(request, accessToken) {
    const response = await gatewayClient.post<ShopApplyResult & { invitationCode?: string }>(
      "/api/v1/seller/shops",
      toCreateRequest(request),
      { headers: auth(accessToken) }
    );
    if (!response.data) return { ...response, data: null };
    const { shopUuid, shopName, shopStatus } = response.data;
    return { ...response, data: { shopUuid, shopName, shopStatus } };
  },

  acceptInvitation(invitationCode, accessToken) {
    return gatewayClient.post<InvitationAcceptResult>(
      "/api/v1/seller/shops/invitations/accept",
      { invitationCode },
      { headers: auth(accessToken) }
    );
  },
};
