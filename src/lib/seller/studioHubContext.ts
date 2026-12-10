import { redirect } from "next/navigation";
import { cache } from "react";

import { loginRequiredHref } from "@/config/auth/loginRequired";
import { shopApiMode } from "@/lib/apiMode";
import { readSession } from "@/lib/session";
import { notificationService } from "@/service/notification";
import { MOCK_SELLER_ACCOUNT_UUID } from "@/service/profile/profileData";
import { profileService } from "@/service/profile";
import { shopService } from "@/service/shop";
import type { MyShop } from "@/service/shop/shopPort";

export type StudioHubContext = {
  sellerName: string;
  shops: MyShop[];
  unreadCount: number;
};

/**
 * 쇼핑몰을 고르기 전 화면(내 쇼핑몰 관리 · 새 쇼핑몰 생성) 공통 데이터.
 * - 쇼핑몰이 가짜 데이터 모드(SHOP_API_MODE·API_MODE=mock)일 때는 로그인 없이 가짜 판매자로 보여 준다.
 * - React cache 로 한 요청 안에서는 한 번만 읽는다.
 */
export const getStudioHubContext = cache(async (): Promise<StudioHubContext> => {
  const session = await readSession();
  const accountUuid =
    session?.accountUuid ?? (shopApiMode() === "mock" ? MOCK_SELLER_ACCOUNT_UUID : null);
  if (!accountUuid) redirect(loginRequiredHref("/studio", { seller: true }));

  const [profile, shops, notification] = await Promise.all([
    profileService().getMyProfile(accountUuid, session?.accessToken),
    shopService().getMyShops(accountUuid, session?.accessToken),
    notificationService().getSummary(accountUuid, session?.accessToken),
  ]);

  return {
    sellerName: profile.data?.name ?? "판매자",
    shops: shops.data ?? [],
    unreadCount: notification.data?.unreadCount ?? 0,
  };
});
