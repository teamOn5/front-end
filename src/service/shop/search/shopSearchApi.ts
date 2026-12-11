import { readSession } from "@/lib/session";
import { mockOk } from "@/service/mockOk";
import { shopListApi } from "@/service/shop/list/shopListApi";

import type { ShopSearchPort } from "./shopSearchPort";

const PAGE_SIZE = 100;
const PAGE_MAX = 5;

/** (임시) shop-service 목록에 검색어 조건이 없어 읽은 뒤 이름 · 설명으로 거른다. 로그인해야 읽힌다 */
export const shopSearchApi: ShopSearchPort = {
  async search({ keyword, page, size }) {
    const accessToken = (await readSession())?.accessToken || null;
    if (!accessToken) return mockOk({ items: [], totalCount: 0, hasNext: false });
    const word = keyword.trim().toLowerCase();
    const matched = [];
    for (let index = 0; index < PAGE_MAX; index += 1) {
      const response = await shopListApi.getShops({ page: index, size: PAGE_SIZE, accessToken });
      if (!response.data) return { ...response, data: null };
      matched.push(
        ...response.data.content.filter((shop) =>
          `${shop.shopName} ${shop.shopDescription ?? ""}`.toLowerCase().includes(word)
        )
      );
      if (!response.data.hasNext) break;
    }
    return mockOk({
      items: matched.slice(page * size, (page + 1) * size).map((shop) => ({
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
      totalCount: matched.length,
      hasNext: (page + 1) * size < matched.length,
    });
  },
};
