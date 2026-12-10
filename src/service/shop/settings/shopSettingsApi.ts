import { gatewayClient } from "@/service/gatewayClient";
import type { ShopRole } from "@/service/shop/shopPort";
import type { ApiResponse } from "@/types/response/apiResponse";

import { readMockExtras, writeMockExtras } from "./shopSettingsMock";
import type {
  ShopBusinessInfo,
  ShopCustomerService,
  ShopProfile,
  ShopSettingsPort,
  ShopSettingsRequest,
} from "./shopSettingsPort";

/** shop-service 판매자 API 응답: { sellerRole, data } (fetchClients 가 한 번 더 data 로 감싼다) */
type SellerResponse<T> = { sellerRole: ShopRole; data: T };

function base(shopUuid: string) {
  return `/api/v1/seller/shop/${encodeURIComponent(shopUuid)}`;
}

function auth(accessToken: string | null) {
  return { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined };
}

/**
 * 지금 shop-service ShopResponse 에는 로고·배너가 없다. 없으면 null 로 채운다.
 * 백엔드가 logoMediaId·logoUrl·bannerMediaId·bannerUrl 을 내려 주기 시작하면 그대로 쓰인다.
 */
type ShopResponse = Omit<ShopProfile, "logoMediaId" | "logoUrl" | "bannerMediaId" | "bannerUrl"> &
  Partial<Pick<ShopProfile, "logoMediaId" | "logoUrl" | "bannerMediaId" | "bannerUrl">>;

function toProfile(shop: ShopResponse): ShopProfile {
  return {
    ...shop,
    logoMediaId: shop.logoMediaId ?? null,
    logoUrl: shop.logoUrl ?? null,
    bannerMediaId: shop.bannerMediaId ?? null,
    bannerUrl: shop.bannerUrl ?? null,
  };
}

function unwrapProfile(
  response: ApiResponse<SellerResponse<ShopResponse>>
): ApiResponse<ShopProfile> {
  return { ...response, data: response.data ? toProfile(response.data.data) : null };
}

/** { sellerRole, data } 에서 data 만 꺼낸다 */
function unwrap<T>(response: ApiResponse<SellerResponse<T>>): ApiResponse<T> {
  return { ...response, data: response.data ? response.data.data : null };
}

/**
 * 진짜 shop-service (SellerShopController)
 * - 로고·배너는 PATCH 에 logoMediaId·bannerMediaId 로 보낸다 (백엔드가 아직 안 받으면 무시된다).
 * - 카테고리·배송비·운영 시간·정산 계좌는 아직 API 가 없어서 가짜 저장소(extras)를 쓴다.
 */
export const shopSettingsApi: ShopSettingsPort = {
  async getSettings({ shopUuid, accessToken }) {
    const [shop, businessInfo] = await Promise.all([
      gatewayClient.get<SellerResponse<ShopResponse>>(base(shopUuid), auth(accessToken)),
      gatewayClient.get<SellerResponse<ShopBusinessInfo>>(
        `${base(shopUuid)}/business-info`,
        auth(accessToken)
      ),
    ]);
    const profile = unwrapProfile(shop);
    if (!profile.data) return { ...profile, data: null };
    return {
      ...profile,
      data: {
        profile: profile.data,
        // 사업자 정보가 아직 없으면(404 등) 화면에서 "등록된 정보 없음"으로 보여 준다
        businessInfo: businessInfo.data?.data ?? null,
        extras: readMockExtras(shopUuid),
      },
    };
  },

  async updateShop({ shopUuid, accessToken }, body) {
    return unwrapProfile(
      await gatewayClient.patch<SellerResponse<ShopResponse>>(
        base(shopUuid),
        body,
        auth(accessToken)
      )
    );
  },

  async changeOperatingStatus({ shopUuid, accessToken }, shopStatus) {
    return unwrapProfile(
      await gatewayClient.patch<SellerResponse<ShopResponse>>(
        `${base(shopUuid)}/operating-status`,
        { shopStatus },
        auth(accessToken)
      )
    );
  },

  async updateCustomerService({ shopUuid, accessToken }, body) {
    return unwrap(
      await gatewayClient.patch<
        SellerResponse<Pick<ShopProfile, "customerServicePhone" | "customerServiceEmail">>
      >(`${base(shopUuid)}/customer-service`, body, auth(accessToken))
    );
  },

  async requestVerification({ shopUuid, accessToken }) {
    return unwrap(
      await gatewayClient.post<SellerResponse<ShopBusinessInfo>>(
        `${base(shopUuid)}/business-info/verification-requests`,
        undefined,
        auth(accessToken)
      )
    );
  },

  async updateBusinessInfo({ shopUuid, accessToken }, body) {
    return unwrap(
      await gatewayClient.patch<SellerResponse<ShopBusinessInfo>>(
        `${base(shopUuid)}/business-info`,
        body,
        auth(accessToken)
      )
    );
  },

  async getCustomerService({ shopUuid, accessToken }) {
    return unwrap(
      await gatewayClient.get<SellerResponse<ShopCustomerService>>(
        `${base(shopUuid)}/customer-service`,
        auth(accessToken)
      )
    );
  },

  async saveExtras({ shopUuid }: ShopSettingsRequest, extras) {
    const saved = writeMockExtras(shopUuid, extras);
    return {
      status: 200,
      code: "MOCK",
      message: "백엔드 API 가 없어 화면 서버에만 임시 저장했습니다.",
      data: saved,
      errors: null,
    };
  },
};
