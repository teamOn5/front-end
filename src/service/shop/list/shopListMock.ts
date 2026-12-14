import { mockOk } from "@/service/mockOk";
import { mockShopSearchData } from "@/service/shop/search/shopSearchData";

import type { ShopListItem, ShopListPort } from "./shopListPort";

/** 가짜 목록: 쇼핑몰 검색 가짜 데이터를 Read DB 모양으로 바꾼다 */
const mockShops: ShopListItem[] = mockShopSearchData.map((shop, index) => ({
  shopId: index + 1,
  shopUuid: shop.shopUuid,
  shopName: shop.name,
  shopDescription: shop.description,
  shopStatus: "ACTIVE",
  logoUrl: shop.logoUrl,
  bannerUrl: null,
  categoryList: shop.categories ? [shop.categories] : [],
  productCount: shop.productCount ?? 0,
  subscriberCount: 0,
  updatedAt: new Date(Date.UTC(2026, 11, 1) - index * 3_600_000).toISOString(),
}));

export const shopListMock: ShopListPort = {
  async getShops({ shopStatus, page, size }) {
    const all = mockShops.filter((shop) => !shopStatus || shop.shopStatus === shopStatus);
    const totalPages = Math.max(1, Math.ceil(all.length / size));
    return mockOk({
      content: all.slice(page * size, (page + 1) * size),
      page,
      size,
      totalElements: all.length,
      totalPages,
      hasNext: page < totalPages - 1,
    });
  },

  async getShop(shopUuid) {
    const shop = mockShops.find((item) => item.shopUuid === shopUuid);
    if (shop) return mockOk(shop);
    return {
      status: 404,
      code: "SHOP4040",
      message: "쇼핑몰을 찾을 수 없습니다.",
      data: null,
      errors: null,
    };
  },
};
