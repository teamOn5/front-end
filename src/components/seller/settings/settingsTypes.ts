import type { ShopSettingsDraft, ShopSettingsErrors } from "@/lib/seller/shopSettingsRules";
import type { ShopSettings, ShopSettingsExtras } from "@/service/shop/settings/shopSettingsPort";

/** 각 섹션이 받는 공통 값 */
export type SettingsSectionProps = {
  draft: ShopSettingsDraft;
  errors: ShopSettingsErrors;
  setField: <K extends keyof ShopSettingsDraft>(key: K, value: ShopSettingsDraft[K]) => void;
  setExtras: (update: (extras: ShopSettingsExtras) => ShopSettingsExtras) => void;
};

/** 입력칸 id (에러가 나면 이 id 로 초점을 옮긴다) */
export const fieldId = (field: string) => `settings-${field}`;

/** 저장된 값 → 화면에서 고치는 값 */
export function toDraft(settings: ShopSettings): ShopSettingsDraft {
  const { profile } = settings;
  const status = profile.shopStatus;
  return {
    shopName: profile.shopName,
    shopDescription: profile.shopDescription ?? "",
    shopUrl: profile.shopUrl ?? "",
    operatingStatus: status === "ACTIVE" || status === "INACTIVE" ? status : null,
    logo: { mediaId: profile.logoMediaId, url: profile.logoUrl },
    banner: { mediaId: profile.bannerMediaId, url: profile.bannerUrl },
    customerServicePhone: profile.customerServicePhone ?? "",
    customerServiceEmail: profile.customerServiceEmail ?? "",
    extras: structuredClone(settings.extras),
  };
}

/** mono-archive → MA (로고가 없을 때 글자 로고) */
export function monogram(shopUrl: string, shopName: string) {
  const words = shopUrl.split("-").filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return (shopUrl.slice(0, 2) || shopName.slice(0, 1)).toUpperCase();
}
