
import { readSession } from "@/lib/session";
import { mockOk } from "@/service/mockOk";
import { shopListApi } from "@/service/shop/list/shopListApi";

import type { ShopSearchPort } from "./shopSearchPort";

/** shop-service GET /api/v1/shop/list?keyword= (이름·설명 검색). 로그인해야 읽힌다 */
export const shopSearchApi: ShopSearchPort = {
  async search({ keyword, page, size }) {
    const accessToken = (await readSession())?.accessToken || null;
    if (!accessToken) return mockOk({ items: [], totalCount: 0, hasNext: false });

    const response = await shopListApi.getShops({
      keyword: keyword.trim().slice(0, 100),
      page,
      size,
      accessToken,
    });

    if (!response.data) return { ...response, data: null };

    return mockOk({
      items: response.data.content.map((shop) => ({
        shopUuid: shop.shopUuid,
        name: shop.shopName,
        englishName: null,
        logoUrl: shop.logoUrl,
        initials: shop.shopName.slice(0, 2),
        categories: shop.categoryList.join(" · "),
        description: shop.shopDescription ?? "",
        productCount: shop.productCount,
        liveCount: 0,
        subscribed: false,
      })),
      totalCount: response.data.totalElements,
      hasNext: response.data.hasNext,
    });
  },
};
