import { cache } from "react";

import { readShopViewer, type ShopViewer } from "@/lib/shop/shopViewer";
import { profileService } from "@/service/profile";
import { storefrontService } from "@/service/shop/storefront";
import { shopSubscriptionService } from "@/service/shop/subscription";

/**
 * 스토어 화면 서버 조회. 레이아웃(상단 카드)과 각 탭 화면이 같은 값을 쓰므로
 * React cache 로 한 요청 안에서는 한 번만 부른다.
 */
export const loadStorefrontShop = cache(async (shopUuid: string) =>
  storefrontService().getShop(shopUuid)
);

/** 스토어를 보는 사람의 상태 */
export type StorefrontViewerState = {
  /** null = 비회원 (구독·쿠폰 받기 불가) */
  viewer: ShopViewer | null;
  /** 헤더 이름 칩과 같은 이름 (안내 띠에 쓴다) */
  name: string | null;
  subscribed: boolean;
};

export const loadStorefrontViewer = cache(
  async (shopUuid: string): Promise<StorefrontViewerState> => {
    const viewer = await readShopViewer();
    if (!viewer) return { viewer: null, name: null, subscribed: false };
    const [subscription, profile] = await Promise.all([
      shopSubscriptionService().getMySubscription(viewer, shopUuid),
      profileService().getMyProfile(viewer.accountUuid, viewer.accessToken),
    ]);
    return {
      viewer,
      name: profile.data?.name ?? null,
      subscribed: subscription.data?.isActive === true,
    };
  }
);
