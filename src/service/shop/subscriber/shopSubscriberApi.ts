import { gatewayClient } from "@/service/gatewayClient";
import type { ShopRole } from "@/service/shop/shopPort";
import type { PageResult } from "@/types/response/pageResult";

import type { ShopSubscriber, ShopSubscriberPort } from "./shopSubscriberPort";

type SellerResponse<T> = { sellerRole: ShopRole; data: T };

type PagedModel<T> = {
  content: T[];
  page: { size: number; number: number; totalElements: number; totalPages: number };
};

export const shopSubscriberApi: ShopSubscriberPort = {
  async getSubscribers({ shopUuid, accessToken }, page, size) {
    const response = await gatewayClient.get<SellerResponse<PagedModel<ShopSubscriber>>>(
      `/api/v1/seller/shop/${encodeURIComponent(shopUuid)}/subscriptions?page=${page}&size=${size}`,
      { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined }
    );
    const paged = response.data?.data;
    const data: PageResult<ShopSubscriber> | null = paged
      ? {
          content: paged.content,
          page: paged.page.number,
          size: paged.page.size,
          totalElements: paged.page.totalElements,
          totalPages: paged.page.totalPages,
          hasNext: paged.page.number < paged.page.totalPages - 1,
        }
      : null;
    return { ...response, data };
  },
};
