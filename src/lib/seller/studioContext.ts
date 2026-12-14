import { notFound, redirect } from "next/navigation";
import { cache } from "react";

import { loginRequiredHref, sellerOnlyHref } from "@/config/auth/loginRequired";
import { shopApiMode } from "@/lib/apiMode";
import { canUseStudio } from "@/lib/auth/authRules";
import { readSession } from "@/lib/session";
import { MOCK_SELLER_ACCOUNT_UUID } from "@/service/profile/profileData";
import { liveService } from "@/service/live";
import type { BroadcastHubStatus } from "@/service/live/livePort";
import { notificationService } from "@/service/notification";
import { profileService } from "@/service/profile";
import { shopService } from "@/service/shop";
import { canEnterStudio, type MyShop } from "@/service/shop/shopPort";

export type StudioContext = {
  sellerName: string;
  /** 지금 보고 있는 쇼핑몰 (내 역할 포함) */
  shop: MyShop;
  /** 내가 속한 쇼핑몰 전부 (쇼핑몰 선택 메뉴) */
  shops: MyShop[];
  unreadCount: number;
  broadcastHub: BroadcastHubStatus;
  /** 로그인 토큰 (진짜 API 를 부를 때 쓴다). 가짜 모드에서 로그인 안 했으면 null */
  accessToken: string | null;
};

/**
 * 판매자 화면 공통 데이터. 헤더·사이드바·오너 전용 화면이 같이 쓴다.
 * React cache 로 한 요청 안에서는 한 번만 읽는다.
 * - 쇼핑몰이 가짜 데이터 모드(SHOP_API_MODE·API_MODE=mock)일 때는 로그인 없이 가짜 판매자로 보여 준다.
 * - 내 쇼핑몰이 아니면 404.
 */
export const getStudioContext = cache(async (shopUuid: string): Promise<StudioContext> => {
  const session = await readSession();
  // 일반 회원은 판매자 화면 · 판매자 기능(서버 액션)을 쓸 수 없다
  if (session && !canUseStudio(session.role)) redirect(sellerOnlyHref(`/studio/${shopUuid}`));
  const accountUuid =
    session?.accountUuid ?? (shopApiMode() === "mock" ? MOCK_SELLER_ACCOUNT_UUID : null);
  if (!accountUuid) redirect(loginRequiredHref(`/studio/${shopUuid}`, { seller: true }));

  const [profile, shops, notification, hub] = await Promise.all([
    profileService().getMyProfile(accountUuid, session?.accessToken),
    shopService().getMyShops(accountUuid, session?.accessToken),
    notificationService().getSummary(accountUuid, session?.accessToken),
    liveService().getBroadcastHubStatus(),
  ]);

  const myShops = shops.data ?? [];
  const shop = myShops.find((item) => item.shopUuid === shopUuid);
  if (!shop) notFound();
  // 운영 정지된 쇼핑몰은 스튜디오에 못 들어간다 (내 쇼핑몰 관리로 돌려보냄)
  if (!canEnterStudio(shop)) redirect("/studio");

  return {
    sellerName: profile.data?.name ?? "판매자",
    shop,
    shops: myShops,
    unreadCount: notification.data?.unreadCount ?? 0,
    broadcastHub: hub.data ?? { version: "-", online: false },
    accessToken: session?.accessToken ?? null,
  };
});
