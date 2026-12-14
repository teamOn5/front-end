import { mockMyShops } from "@/service/shop/shopData";

import type { ShopBusinessInfo, ShopSettings, ShopSettingsExtras } from "./shopSettingsPort";

const banner = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1920&h=600&q=80`;

/** 쇼핑몰마다 다른 가짜 값 (디자인은 모노 아카이브 기준) */
const seeds: Record<
  string,
  {
    description: string;
    /** 배너 파일 (mediaId 와 주소) */
    banner?: { mediaId: string; url: string };
    businessInfo: Omit<ShopBusinessInfo, "shopUuid"> | null;
    extras: Partial<ShopSettingsExtras>;
  }
> = {
  "mono-archive": {
    description: "정제된 미니멀리즘과 감각적인 실루엣을 제안하는 셀렉트 컨템포러리 브랜드.",
    businessInfo: {
      businessNumber: "214-88-92184",
      businessName: "주식회사 모노아카이브",
      representativeName: "김민서",
      businessAddress: "서울특별시 강남구 압구정로 14길 28, 4층 (신사동)",
      ecommerceLicenseNumber: "제 2024-서울강남-1829호",
      verificationStatus: "VERIFIED",
      verifiedAt: "2026-11-17T15:40:00",
      rejectedAt: null,
      rejectionReason: null,
      updatedAt: "2026-11-17T15:40:00",
    },
    banner: {
      mediaId: "8f3c2a10-5b7e-4d21-9c4a-1e2f3a4b5c61",
      url: banner("1441986300917-64674bd600d8"),
    },
    extras: {
      banner: {
        fileName: "mono_archive_ss25_wide_hero.webp",
        caption: "2025 SPRING / SUMMER COLLECTION",
      },
    },
  },
  "slow-living-room": {
    description: "천천히 오래 쓰는 생활 도구를 고르는 리빙 편집숍.",
    businessInfo: {
      businessNumber: "120-81-47521",
      businessName: "슬로우리빙룸",
      representativeName: "김민서",
      businessAddress: "서울특별시 마포구 연남로 12, 2층",
      ecommerceLicenseNumber: null,
      verificationStatus: "PENDING",
      verifiedAt: null,
      rejectedAt: null,
      rejectionReason: null,
      updatedAt: "2026-12-01T10:20:00",
    },
    extras: { categoryId: 4 },
  },
  "ongi-ceramic": {
    description: "손으로 빚은 온기 있는 식기와 도자 오브제.",
    businessInfo: {
      businessNumber: "305-12-33417",
      businessName: "온기세라믹",
      representativeName: "김민서",
      businessAddress: "경기도 이천시 신둔면 도자예술로 5",
      ecommerceLicenseNumber: "제 2023-경기이천-0412호",
      verificationStatus: "REJECTED",
      verifiedAt: null,
      rejectedAt: "2026-11-28T09:10:00",
      rejectionReason: "사업자등록증 사본의 상호명이 입력한 상호명과 달라요.",
      updatedAt: "2026-11-28T09:10:00",
    },
    extras: { categoryId: 4 },
  },
};

/** 진짜 모드의 처음 값 (아직 입력하지 않은 상태) */
export const emptyShopSettingsExtras: ShopSettingsExtras = {
  banner: { fileName: null, caption: "" },
  categoryId: 0,
  shipping: {
    baseFee: 0,
    freeThreshold: 0,
    remoteExtraFee: 0,
    courier: "",
    returnZipCode: "",
    returnAddress: "",
    returnAddressDetail: "",
  },
  customerServiceHours: "",
  settlementAccount: { bankName: "", maskedNumber: "", holderName: "", nameVerified: false },
};

export const defaultShopSettingsExtras: ShopSettingsExtras = {
  banner: { fileName: null, caption: "" },
  categoryId: 1,
  shipping: {
    baseFee: 3000,
    freeThreshold: 70000,
    remoteExtraFee: 3500,
    courier: "CJ대한통운",
    returnZipCode: "06035",
    returnAddress: "서울특별시 강남구 압구정로 14길 28 (신사동)",
    returnAddressDetail: "모노아카이브 물류센터 B1F 스마트풀필먼트",
  },
  customerServiceHours: "평일 10:00 - 18:00 (점심 12:30 - 13:30)",
  settlementAccount: {
    bankName: "신한은행",
    maskedNumber: "110 - •••• - ••••82",
    holderName: "주식회사 모노아카이브",
    nameVerified: true,
  },
};

/** 가짜 저장소의 처음 값. 오너인 쇼핑몰만 만든다 (직원은 설정 화면에 못 들어온다) */
export function seedShopSettings(): Map<string, ShopSettings> {
  const store = new Map<string, ShopSettings>();
  for (const shop of mockMyShops) {
    const seed = seeds[shop.shopUuid];
    store.set(shop.shopUuid, {
      profile: {
        shopUuid: shop.shopUuid,
        shopName: shop.name,
        shopDescription: seed?.description ?? null,
        shopUrl: shop.shopUrl,
        shopStatus: shop.shopStatus,
        customerServicePhone: "02-541-9820",
        customerServiceEmail: `support@${shop.shopUrl.replace(/-/g, "")}.kr`,
        shopAddress: null,
        // 디자인처럼 모노 아카이브는 로고 없이 글자 로고(MA)로 보인다
        logoMediaId: null,
        logoUrl: null,
        bannerMediaId: seed?.banner?.mediaId ?? null,
        bannerUrl: seed?.banner?.url ?? null,
        createdAt: "2024-09-01T09:00:00",
        updatedAt: "2026-12-07T09:47:12",
      },
      businessInfo: seed?.businessInfo ? { shopUuid: shop.shopUuid, ...seed.businessInfo } : null,
      extras: { ...structuredClone(defaultShopSettingsExtras), ...seed?.extras },
    });
  }
  return store;
}
