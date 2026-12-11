import { apiMode } from "@/lib/apiMode";
import { mockOk } from "@/service/mockOk";
import type { ApiResponse } from "@/types/response/apiResponse";

import {
  defaultShopSettingsExtras,
  emptyShopSettingsExtras,
  seedShopSettings,
} from "./shopSettingsData";
import {
  CLEAR_MEDIA_ID,
  type ShopSettings,
  type ShopSettingsExtras,
  type ShopSettingsPort,
} from "./shopSettingsPort";

/**
 * 가짜 저장소. 개발 서버가 켜져 있는 동안 저장한 값이 남는다 (서버를 다시 켜면 처음 값으로).
 * 화면(라우트)마다 모듈이 따로 올라올 수 있어서 globalThis 에 하나만 둔다.
 * 진짜 모드에서도 백엔드에 없는 설정(extras)은 여기에 저장한다.
 */
const shared = globalThis as typeof globalThis & {
  __livepickShopSettingsStoreV3?: Map<string, ShopSettings>;
  __livepickShopExtrasStoreV3?: Map<string, ShopSettingsExtras>;
};
shared.__livepickShopSettingsStoreV3 ??= seedShopSettings();
const store = shared.__livepickShopSettingsStoreV3;

function notFound<T>(): ApiResponse<T> {
  return {
    status: 404,
    code: "SHOP404",
    message: "쇼핑몰을 찾을 수 없습니다.",
    data: null,
    errors: null,
  };
}

function find(shopUuid: string): ShopSettings | undefined {
  return store.get(shopUuid);
}

function touch(settings: ShopSettings) {
  settings.profile = { ...settings.profile, updatedAt: new Date().toISOString() };
}

export const shopSettingsMock: ShopSettingsPort = {
  async getSettings({ shopUuid }) {
    const settings = find(shopUuid);
    if (!settings) return notFound();
    return mockOk(structuredClone(settings));
  },

  async updateShop({ shopUuid }, body) {
    const settings = find(shopUuid);
    if (!settings) return notFound();
    const next = { ...settings.profile };
    if (body.shopName !== undefined) next.shopName = body.shopName;
    if (body.shopDescription !== undefined) next.shopDescription = body.shopDescription || null;
    if (body.shopUrl !== undefined) next.shopUrl = body.shopUrl || null;
    if (body.shopAddress !== undefined) next.shopAddress = body.shopAddress || null;
    // 로고·배너: 빈 문자열 = 지우기, mediaId(UUID) = 바꾸기. 가짜 업로드는 파일 주소가 없어서 url 은 null
    // (같은 화면에서는 내 컴퓨터 미리보기가 계속 보이고, 새로고침하면 빈 자리로 보인다)
    if (body.logoMediaId !== undefined) {
      next.logoMediaId = body.logoMediaId === CLEAR_MEDIA_ID ? null : body.logoMediaId;
      next.logoUrl = null;
    }
    if (body.bannerMediaId !== undefined) {
      next.bannerMediaId = body.bannerMediaId === CLEAR_MEDIA_ID ? null : body.bannerMediaId;
      next.bannerUrl = null;
    }
    settings.profile = next;
    touch(settings);
    return mockOk({ ...settings.profile });
  },

  async changeOperatingStatus({ shopUuid }, shopStatus) {
    const settings = find(shopUuid);
    if (!settings) return notFound();
    const current = settings.profile.shopStatus;
    if (current !== "ACTIVE" && current !== "INACTIVE") {
      return {
        status: 409,
        code: "SHOP409",
        message: "심사 대기 또는 운영 정지 상태에서는 영업 상태를 바꿀 수 없습니다.",
        data: null,
        errors: null,
      };
    }
    settings.profile = { ...settings.profile, shopStatus };
    touch(settings);
    return mockOk({ ...settings.profile });
  },

  async updateCustomerService({ shopUuid }, body) {
    const settings = find(shopUuid);
    if (!settings) return notFound();
    const next = { ...settings.profile };
    if (body.customerServicePhone !== undefined) {
      next.customerServicePhone = body.customerServicePhone || null;
    }
    if (body.customerServiceEmail !== undefined) {
      next.customerServiceEmail = body.customerServiceEmail || null;
    }
    settings.profile = next;
    touch(settings);
    return mockOk({
      customerServicePhone: next.customerServicePhone,
      customerServiceEmail: next.customerServiceEmail,
    });
  },

  async requestVerification({ shopUuid }) {
    const settings = find(shopUuid);
    if (!settings?.businessInfo) return notFound();
    settings.businessInfo = {
      ...settings.businessInfo,
      verificationStatus: "PENDING",
      rejectedAt: null,
      rejectionReason: null,
      updatedAt: new Date().toISOString(),
    };
    return mockOk({ ...settings.businessInfo });
  },

  async updateBusinessInfo({ shopUuid }, body) {
    const settings = find(shopUuid);
    if (!settings) return notFound();
    const now = new Date().toISOString();
    settings.businessInfo = {
      shopUuid,
      businessNumber: body.businessNumber,
      businessName: body.businessName,
      representativeName: body.representativeName,
      businessAddress: body.businessAddress,
      ecommerceLicenseNumber: body.ecommerceLicenseNumber,
      // 내용이 바뀌면 다시 심사 받는다 (백엔드 정책은 백엔드 응답을 따른다)
      verificationStatus: "PENDING",
      verifiedAt: null,
      rejectedAt: null,
      rejectionReason: null,
      updatedAt: now,
    };
    return mockOk({ ...settings.businessInfo });
  },

  async getCustomerService({ shopUuid }) {
    const settings = find(shopUuid);
    if (!settings) return notFound();
    return mockOk({
      customerServicePhone: settings.profile.customerServicePhone,
      customerServiceEmail: settings.profile.customerServiceEmail,
    });
  },

  async saveExtras({ shopUuid }, extras) {
    const settings = find(shopUuid);
    if (!settings) return notFound();
    settings.extras = structuredClone(extras);
    touch(settings);
    return mockOk(structuredClone(settings.extras));
  },
};

/**
 * 진짜 모드용: 백엔드에 없는 설정(extras)만 따로 보관한다.
 * 진짜 쇼핑몰 UUID 는 가짜 저장소에 없으니, 처음엔 기본값을 준다.
 */
shared.__livepickShopExtrasStoreV3 ??= new Map<string, ShopSettingsExtras>();
const extrasOnly = shared.__livepickShopExtrasStoreV3;

export function readMockExtras(shopUuid: string): ShopSettingsExtras {
  return structuredClone(
    extrasOnly.get(shopUuid) ??
      (apiMode() === "api"
        ? emptyShopSettingsExtras
        : (find(shopUuid)?.extras ?? defaultShopSettingsExtras))
  );
}

export function writeMockExtras(shopUuid: string, extras: ShopSettingsExtras): ShopSettingsExtras {
  extrasOnly.set(shopUuid, structuredClone(extras));
  return structuredClone(extras);
}
