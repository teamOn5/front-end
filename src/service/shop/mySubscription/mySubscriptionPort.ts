import type { UserViewer } from "@/lib/user/userViewer";
import type { ApiResponse } from "@/types/response/apiResponse";

/** 3단계 카테고리 (구독 관리 필터용) */
export type SubscriptionCategory = {
  id: string;
  name: string;
  /** 1단계 아이콘 이름 (화면에서 아이콘으로 바꾼다) */
  icon?: string;
  children?: SubscriptionCategory[];
};

export type SubscribedShopLive = {
  liveId: string;
  title: string;
  status: "LIVE" | "RESERVED";
  scheduledStartAt: string | null;
  viewerCount: number | null;
  /** 방송 알림 예약을 했는지 */
  reserved: boolean;
};

export type SubscribedShopProduct = {
  productId: string;
  name: string;
  thumbnailUrl: string | null;
  price: number;
  /** 가격 아래 한 줄 (3000원 할인, 품절임박, 무료배송 …) */
  badge: string | null;
  badgeTone: "danger" | "muted" | null;
};

/** 내가 구독한 쇼핑몰 한 곳 */
export type SubscribedShop = {
  shopUuid: string;
  shopName: string;
  /** 영문 이름 (ACNER). 없으면 null */
  shopNameEn: string | null;
  logoUrl: string | null;
  /** 로고가 없을 때 보이는 글자 */
  initials: string;
  verified: boolean;
  description: string;
  /** [1단계, 2단계, 3단계] 카테고리 id */
  categoryIds: string[];
  /** [1단계, 2단계, 3단계] 카테고리 이름 */
  categoryPath: string[];
  /** 이름 아래 짧은 분류 (영상장비 / 음향) */
  categoryLabel: string;
  subscriberCount: number;
  subscribedAt: string;
  nextLive: SubscribedShopLive | null;
  recentProducts: SubscribedShopProduct[];
};

/**
 * 내 구독 쇼핑몰.
 * - 목록: (임시) GET /api/v1/shop/subscriptions/me — 백엔드 API 가 아직 없다
 * - 구독 취소: shop-service USER-SHOP-03 DELETE /api/v1/shop/{shopUuid}/subscription (완료)
 */
export interface MySubscriptionPort {
  getMySubscriptions(viewer: UserViewer): Promise<ApiResponse<SubscribedShop[]>>;
  getCategories(): Promise<ApiResponse<SubscriptionCategory[]>>;
  unsubscribe(viewer: UserViewer, shopUuid: string): Promise<ApiResponse<null>>;
}
