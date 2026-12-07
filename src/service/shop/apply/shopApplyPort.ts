import type { ShopStatus } from "@/service/shop/shopPort";
import type { ApiResponse } from "@/types/response/apiResponse";

/** 취급 카테고리 선택지 (나중에 category-service 대분류로 바꾼다) */
export type ShopCategoryOption = {
  categoryId: number;
  name: string;
};

/**
 * 새 쇼핑몰 개설 신청 (SHOP-02). 이름은 shop-service 의 ShopUpdateRequest·ShopBusinessInfoUpdateRequest 와 맞췄다.
 * 파일은 URL 이 아니라 업로드 완료 후 받은 mediaId 를 보낸다.
 */
export type ShopApplyRequest = {
  shopName: string;
  shopUrl: string;
  categoryIds: number[];
  shopDescription: string;
  customerServicePhone: string;
  customerServiceEmail: string;
  shopAddress: string;
  logoMediaId: number | null;
  bannerMediaId: number | null;
  businessNumber: string;
  businessName: string;
  representativeName: string;
  businessAddress: string;
  ecommerceLicenseNumber: string;
  businessLicenseMediaId: number;
  ecommerceLicenseMediaId: number | null;
};

export type ShopApplyResult = {
  shopUuid: string;
  shopName: string;
  shopStatus: ShopStatus;
};

export type ShopUrlAvailability = {
  shopUrl: string;
  available: boolean;
};

export type InvitationAcceptResult = {
  shopUuid: string;
  shopName: string;
};

/** shop-service: 개설 신청 · URL 중복 확인 · 직원 초대 수락 */
export interface ShopApplyPort {
  getCategoryOptions(): Promise<ApiResponse<ShopCategoryOption[]>>;
  checkUrlAvailability(
    shopUrl: string,
    accessToken: string | null
  ): Promise<ApiResponse<ShopUrlAvailability>>;
  applyShop(
    request: ShopApplyRequest,
    accessToken: string | null
  ): Promise<ApiResponse<ShopApplyResult>>;
  acceptInvitation(
    invitationCode: string,
    accessToken: string | null
  ): Promise<ApiResponse<InvitationAcceptResult>>;
}
