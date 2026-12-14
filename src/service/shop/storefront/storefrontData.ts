import type {
  ShopBusinessInfo,
  ShopProfile,
  ShopSettingsExtras,
} from "@/service/shop/settings/shopSettingsPort";

import type { StorefrontBusinessInfo, StorefrontInfo, StorefrontShop } from "./storefrontPort";

/** (가짜) 구독자 수·상품 수·별점. shop/list Read DB 가 없는 가짜 모드에서만 쓴다 */
const MOCK_COUNTS = { subscriberCount: 148_000, productCount: 128, rating: 4.9 };

/**
 * 가짜 스토어 (디자인 예시 MONO ARCHIVE)
 * 스튜디오 가짜 저장소에 없는 쇼핑몰(검색 결과의 가짜 쇼핑몰 등)로 들어오면 이 내용을 보여 준다.
 */
export function mockStorefrontShop(shopUuid: string): StorefrontShop {
  return {
    shopUuid,
    shopName: "MONO ARCHIVE",
    shopDescription: "타임리스 실루엣과 미니멀 테일러링 아카이브 스토어",
    shopUrl: "mono-archive",
    shopStatus: "ACTIVE",
    customerServicePhone: "1588-0294",
    customerServiceEmail: "cs@monoarchive.co.kr",
    shopAddress: "서울특별시 강남구 압구정로 42길 18 모노빌딩 4층",
    logoUrl: null,
    bannerUrl:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=max&w=2400&q=85",
    createdAt: "2024-09-01T09:00:00",
    ...MOCK_COUNTS,
  };
}

/** 판매자 설정의 쇼핑몰 정보 → 사용자 스토어 */
export function storefrontFromProfile(profile: ShopProfile): StorefrontShop {
  return {
    shopUuid: profile.shopUuid,
    shopName: profile.shopName,
    shopDescription: profile.shopDescription,
    shopUrl: profile.shopUrl,
    shopStatus: profile.shopStatus,
    customerServicePhone: profile.customerServicePhone,
    customerServiceEmail: profile.customerServiceEmail,
    shopAddress: profile.shopAddress,
    logoUrl: profile.logoUrl,
    bannerUrl: profile.bannerUrl,
    createdAt: profile.createdAt,
    ...MOCK_COUNTS,
  };
}

/** 판매자 사업자 정보 → 공개 항목만 */
export function publicBusinessInfo(info: ShopBusinessInfo | null): StorefrontBusinessInfo | null {
  if (!info) return null;
  return {
    businessName: info.businessName,
    representativeName: info.representativeName,
    businessNumber: info.businessNumber,
    ecommerceLicenseNumber: info.ecommerceLicenseNumber,
    businessAddress: info.businessAddress,
    verified: info.verificationStatus === "VERIFIED",
  };
}

/** 판매자 설정 extras + 사업자 정보 → 스토어 정보 탭 */
export function storefrontInfoFrom(
  extras: ShopSettingsExtras,
  business: StorefrontBusinessInfo | null
): StorefrontInfo {
  return {
    business,
    shipping: { ...extras.shipping },
    customerServiceHours: extras.customerServiceHours,
  };
}

/** 스튜디오 가짜 저장소에 없는 쇼핑몰의 사업자 정보 (디자인 예시) */
export const mockFallbackBusiness: StorefrontBusinessInfo = {
  businessName: "(주)모노아카이브스튜디오",
  representativeName: "성민규",
  businessNumber: "214-88-90432",
  ecommerceLicenseNumber: "제2024-서울강남-03829호",
  businessAddress: "서울특별시 강남구 압구정로 42길 18 모노빌딩 4층",
  verified: true,
};
