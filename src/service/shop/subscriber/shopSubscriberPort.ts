import type { ApiResponse } from "@/types/response/apiResponse";
import type { PageResult } from "@/types/response/pageResult";

/**
 * 쇼핑몰 구독자 목록 (오너·직원) — shop-service SHOP-22
 * GET /api/v1/seller/shop/{shopUuid}/subscriptions?page=&size=  (page 는 0부터, 기본 20개)
 */

/** shop-service ShopSubscriberResponse */
export type ShopSubscriber = {
  subscriberUuid: string;
  subscribedAt: string;
};

export type ShopSubscriberRequest = {
  shopUuid: string;
  accessToken: string | null;
};

export interface ShopSubscriberPort {
  getSubscribers(
    request: ShopSubscriberRequest,
    page: number,
    size: number
  ): Promise<ApiResponse<PageResult<ShopSubscriber>>>;
}
