"use server";

import { refresh } from "next/cache";

import type { ActionResult } from "@/lib/media/mediaTypes";
import { requireOwner } from "@/lib/seller/ownerAccess";
import {
  type ShopSettingsDraft,
  type ShopSettingsErrors,
  validateShopSettings,
} from "@/lib/seller/shopSettingsRules";
import { shopSettingsService } from "@/service/shop/settings";
import {
  CLEAR_MEDIA_ID,
  type ShopBusinessInfo,
  type ShopCustomerServiceBody,
  type ShopSettings,
  type ShopUpdateBody,
} from "@/service/shop/settings/shopSettingsPort";

export type SaveShopSettingsResult =
  | { ok: true; data: ShopSettings }
  | { ok: false; message: string; fieldErrors?: ShopSettingsErrors; data?: ShopSettings };

/** 바뀐 값만 담는다 (PATCH 는 안 보낸 값을 그대로 둔다) */
function changed<T extends Record<string, string | undefined>>(
  next: T,
  current: Record<keyof T, string | null>
): Partial<T> {
  const body: Partial<T> = {};
  for (const key of Object.keys(next) as (keyof T)[]) {
    if ((next[key] ?? "") !== (current[key] ?? "")) body[key] = next[key];
  }
  return body;
}

/**
 * 스토어 정보 저장 (오너 전용)
 * 바뀐 묶음만 차례로 부른다: 쇼핑몰 정보 → 영업 상태 → 고객센터 → (임시) 나머지 설정.
 * 중간에 실패하면 그 앞까지는 저장된 상태라서, 새로 읽은 값을 같이 돌려준다.
 */
export async function saveShopSettingsAction(
  shopUuid: string,
  draft: ShopSettingsDraft
): Promise<SaveShopSettingsResult> {
  const owner = await requireOwner(shopUuid);
  if (!owner.ok) return owner;

  const service = shopSettingsService();
  const request = { shopUuid, accessToken: owner.accessToken };
  const current = await service.getSettings(request);
  if (!current.data) {
    return { ok: false, message: current.message || "스토어 정보를 불러오지 못했어요." };
  }
  const { profile } = current.data;
  const fieldErrors = validateShopSettings(draft, {
    shopUrl: profile.shopUrl,
    extras: current.data.extras,
  });
  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, message: "입력 내용을 확인해 주세요.", fieldErrors };
  }

  const steps: { label: string; run: () => Promise<{ status: number; message: string }> }[] = [];

  const shopBody: ShopUpdateBody = changed(
    {
      shopName: draft.shopName.trim(),
      shopDescription: draft.shopDescription.trim(),
      shopUrl: draft.shopUrl.trim(),
    },
    profile
  );
  // 로고·배너: 바뀌었으면 새 mediaId(UUID), 지웠으면 빈 문자열
  // 백엔드 응답에는 mediaId 가 없고 URL 만 있다 → 저장돼 있던 URL 을 지웠는지도 본다
  if (draft.logo.mediaId !== profile.logoMediaId || (profile.logoUrl && !draft.logo.url)) {
    shopBody.logoMediaId = draft.logo.mediaId ?? CLEAR_MEDIA_ID;
  }
  if (draft.banner.mediaId !== profile.bannerMediaId || (profile.bannerUrl && !draft.banner.url)) {
    shopBody.bannerMediaId = draft.banner.mediaId ?? CLEAR_MEDIA_ID;
  }
  if (Object.keys(shopBody).length > 0) {
    steps.push({ label: "쇼핑몰 정보", run: () => service.updateShop(request, shopBody) });
  }

  const nextStatus = draft.operatingStatus;
  if (nextStatus && nextStatus !== profile.shopStatus) {
    steps.push({
      label: "영업 상태",
      run: () => service.changeOperatingStatus(request, nextStatus),
    });
  }

  const csBody: ShopCustomerServiceBody = changed(
    {
      customerServicePhone: draft.customerServicePhone.trim(),
      customerServiceEmail: draft.customerServiceEmail.trim(),
    },
    profile
  );
  if (Object.keys(csBody).length > 0) {
    steps.push({
      label: "고객센터 정보",
      run: () => service.updateCustomerService(request, csBody),
    });
  }

  if (JSON.stringify(draft.extras) !== JSON.stringify(current.data.extras)) {
    steps.push({ label: "채널·배송 설정", run: () => service.saveExtras(request, draft.extras) });
  }

  const done: string[] = [];
  for (const step of steps) {
    const response = await step.run();
    if (response.status < 200 || response.status >= 300) {
      const latest = await service.getSettings(request);
      if (done.length > 0) refresh();
      const saved = done.length > 0 ? ` (${done.join(", ")}은 저장됐어요)` : "";
      return {
        ok: false,
        message: `${step.label} 저장에 실패했어요: ${response.message || "잠시 후 다시 시도해 주세요."}${saved}`,
        data: latest.data ?? undefined,
      };
    }
    done.push(step.label);
  }

  // 헤더의 쇼핑몰 로고·이름도 새로 받게 한다
  if (done.length > 0) refresh();
  const latest = await service.getSettings(request);
  if (!latest.data) return { ok: false, message: "저장 후 정보를 다시 불러오지 못했어요." };
  return { ok: true, data: latest.data };
}

/** SHOP-14 사업자 인증 다시 요청 (반려됐을 때) */
export async function requestBusinessVerificationAction(
  shopUuid: string
): Promise<ActionResult<ShopBusinessInfo>> {
  const owner = await requireOwner(shopUuid);
  if (!owner.ok) return owner;
  const response = await shopSettingsService().requestVerification({
    shopUuid,
    accessToken: owner.accessToken,
  });
  if (!response.data) {
    return { ok: false, message: response.message || "인증 요청에 실패했어요." };
  }
  return { ok: true, data: response.data };
}
