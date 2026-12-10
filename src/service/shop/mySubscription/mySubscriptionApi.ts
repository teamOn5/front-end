import type { UserViewer } from "@/lib/user/userViewer";
import { gatewayClient } from "@/service/gatewayClient";
import { shopSubscriptionService } from "@/service/shop/subscription";
import type { ShopStatus } from "@/service/shop/shopPort";

import type {
  MySubscriptionPort,
  SubscribedShop,
  SubscriptionCategory,
} from "./mySubscriptionPort";

/** shop-service MySubscribedShopResponse */
type MySubscribedShopResponse = {
  shopUuid: string;
  shopName: string;
  shopDescription: string | null;
  logoUrl: string | null;
  shopStatus: ShopStatus;
  subscriberCount: number;
  subscribedAt: string;
};

function auth({ accessToken }: UserViewer) {
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;
}

/** 로고가 없을 때 보이는 글자 (영문이면 앞 두 글자 대문자, 한글이면 앞 글자) */
function initialsOf(name: string) {
  const trimmed = name.trim();
  return /^[a-z]/i.test(trimmed) ? trimmed.slice(0, 2).toUpperCase() : trimmed.slice(0, 1);
}

/**
 * shop-service 가 주는 값만 채운다.
 * 카테고리(category-service) · 다음 라이브(live-service) · 최신 상품(product-service)은
 * 그 서비스들과 연동할 때 채운다 → 지금은 비워 두고 화면에서 숨겨진다.
 */
function toSubscribedShop(shop: MySubscribedShopResponse): SubscribedShop {
  return {
    shopUuid: shop.shopUuid,
    shopName: shop.shopName,
    shopNameEn: null,
    logoUrl: shop.logoUrl,
    initials: initialsOf(shop.shopName),
    verified: false,
    description: shop.shopDescription ?? "",
    categoryIds: [],
    categoryPath: [],
    categoryLabel: "",
    subscriberCount: shop.subscriberCount,
    subscribedAt: shop.subscribedAt,
    nextLive: null,
    recentProducts: [],
  };
}

export const mySubscriptionApi: MySubscriptionPort = {
  /** 내 구독 목록: shop-service GET /api/v1/shop/subscriptions/me */
  async getMySubscriptions(viewer) {
    const response = await gatewayClient.get<MySubscribedShopResponse[]>(
      "/api/v1/shop/subscriptions/me",
      { headers: auth(viewer) }
    );
    return { ...response, data: response.data ? response.data.map(toSubscribedShop) : null };
  },
  /** (임시) category-service 연동 전이라 index.ts 에서 가짜를 쓴다 */
  getCategories() {
    return gatewayClient.get<SubscriptionCategory[]>("/api/v1/categories/tree");
  },
  /** 구독 취소: DELETE /api/v1/shop/{shopUuid}/subscription */
  async unsubscribe(viewer, shopUuid) {
    const response = await shopSubscriptionService().unsubscribe(viewer, shopUuid);
    return { ...response, data: null };
  },
};
