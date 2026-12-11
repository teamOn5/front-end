import { gatewayClient } from "@/service/gatewayClient";
import type { PageResult } from "@/types/response/pageResult";

import type { ShopListItem, ShopListPort } from "./shopListPort";

/** shop-service 목록 응답 (Spring PagedModel) */
type PagedModel<T> = {
  content: T[];
  page: { size: number; number: number; totalElements: number; totalPages: number };
};

const BASE = "/api/v1/shop/list";

function auth(accessToken: string | null) {
  return { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined };
}

function toItem(item: ShopListItem): ShopListItem {
  return {
    ...item,
    categoryList: item.categoryList ?? [],
    productCount: item.productCount ?? 0,
    subscriberCount: item.subscriberCount ?? 0,
  };
}

/** 진짜 shop-service 쇼핑몰 목록 (Read DB) */
export const shopListApi: ShopListPort = {
  async getShops({ shopStatus, keyword, page, size, accessToken }) {
    const query = new URLSearchParams({ page: String(page), size: String(size) });
    if (shopStatus) query.set("shopStatus", shopStatus);
    if (keyword) query.set("keyword", keyword);
    const response = await gatewayClient.get<PagedModel<ShopListItem>>(
      `${BASE}?${query}`,
      auth(accessToken)
    );
    const paged = response.data;
    const data: PageResult<ShopListItem> | null = paged
      ? {
          content: paged.content.map(toItem),
          page: paged.page.number,
          size: paged.page.size,
          totalElements: paged.page.totalElements,
          totalPages: paged.page.totalPages,
          hasNext: paged.page.number < paged.page.totalPages - 1,
        }
      : null;
    return { ...response, data };
  },

  async getShop(shopUuid, accessToken) {
    const response = await gatewayClient.get<ShopListItem>(
      `${BASE}/${encodeURIComponent(shopUuid)}`,
      auth(accessToken)
    );
    return { ...response, data: response.data ? toItem(response.data) : null };
  },
};
